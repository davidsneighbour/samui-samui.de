import { describe, expect, it } from 'vitest';
import { validateDocroot } from '../scripts/deploy/lib/config.ts';
import {
  isReleaseName,
  releaseCommit,
  releaseDate,
  releaseName,
} from '../scripts/deploy/lib/dreamhost.ts';
import {
  fileToUrlPath,
  isImmutableAsset,
  planPurge,
} from '../scripts/deploy/lib/purge-plan.ts';
import { parseSelection } from '../scripts/deploy/lib/release-selection.ts';
import {
  newPostsInRelease,
  parseFeedPosts,
} from '../scripts/deploy/lib/social-notice.ts';

const SITE = 'https://samui-samui.de';

describe('validateDocroot', () => {
  it('accepts the DreamHost web directory', () => {
    expect(
      validateDocroot('/home/samuisamui/samui-samui.de/public', 'samuisamui'),
    ).toBe('/home/samuisamui/samui-samui.de/public');
  });

  it.each([
    ['', 'empty'],
    ['/', 'root'],
    ['/home/samuisamui', 'home directory'],
    ['/home/samuisamui/samui-samui.de', 'site directory'],
    ['/home/samuisamui/samui-samui.de/public/', 'trailing slash'],
    ['home/samuisamui/samui-samui.de/public', 'relative'],
    ['/home/samuisamui/../other/public', 'dot-dot'],
    ['/home/samuisamui/site dir/public', 'space'],
    ['/home/samuisamui/samui-samui.de/$(rm -rf ~)', 'shell metacharacters'],
    ['/var/www/samui-samui.de/public', 'outside /home'],
  ])('rejects %j (%s)', (docroot) => {
    expect(() => validateDocroot(docroot)).toThrow(/Refusing DREAMHOST_PATH/);
  });

  it('rejects another user’s home', () => {
    expect(() =>
      validateDocroot('/home/other/samui-samui.de/public', 'samuisamui'),
    ).toThrow(/inside \/home\/samuisamui\//);
  });
});

describe('release names', () => {
  it('are sortable UTC timestamps with the git sha', () => {
    const name = releaseName(
      new Date('2026-10-09T08:30:00.123Z'),
      '1aaaef2',
      false,
    );
    expect(name).toBe('20261009T083000Z-1aaaef2');
    expect(isReleaseName(name)).toBe(true);
    expect(isReleaseName(`${name}-dirty`)).toBe(true);
  });

  it('never match paths that could escape the releases directory', () => {
    for (const name of [
      '',
      '.',
      '..',
      '../public',
      '*',
      '20261009T083000Z/../x',
    ]) {
      expect(isReleaseName(name)).toBe(false);
    }
  });
});

describe('fileToUrlPath', () => {
  it('maps directory-format pages to trailing-slash URLs', () => {
    expect(fileToUrlPath('index.html')).toBe('/');
    expect(fileToUrlPath('2026/10/neuer-post/index.html')).toBe(
      '/2026/10/neuer-post/',
    );
    expect(fileToUrlPath('archiv/themen/müll/index.html')).toBe(
      '/archiv/themen/m%C3%BCll/',
    );
    expect(fileToUrlPath('rss.xml')).toBe('/rss.xml');
  });

  it('skips files that are not one addressable URL', () => {
    expect(fileToUrlPath('404.html')).toBeNull();
    expect(fileToUrlPath('.htaccess')).toBeNull();
  });

  it('recognises fingerprinted Astro output', () => {
    expect(isImmutableAsset('assets/BaseHead.Bgn8Dyxd.css')).toBe(true);
    expect(isImmutableAsset('assets/webfonts/100/font.woff2')).toBe(false);
  });
});

describe('planPurge', () => {
  const contentDeploy = {
    added: [
      '2026/10/neuer-post/index.html',
      'assets/cover.Abc123.webp',
      'pagefind/fragment/de_1.pf_fragment',
    ],
    changed: [
      '2026/10/neuer-post/index.html',
      'index.html',
      'seite/2/index.html',
      'rss.xml',
      'sitemap-0.xml',
      'pagefind/pagefind-entry.json',
      'assets/cover.Abc123.webp',
      'pagefind/fragment/de_1.pf_fragment',
    ],
    deleted: ['pagefind/fragment/de_0.pf_fragment'],
  };

  it('purges exactly the changed URLs for a content deploy', () => {
    const plan = planPurge(contentDeploy, { siteUrl: SITE });
    expect(plan.mode).toBe('selective');
    expect(plan.tags).toEqual([]);
    expect(plan.urls).toEqual([
      `${SITE}/`,
      `${SITE}/2026/10/neuer-post/`,
      `${SITE}/seite/2/`,
      `${SITE}/pagefind/fragment/de_0.pf_fragment`,
      `${SITE}/pagefind/pagefind-entry.json`,
      `${SITE}/rss.xml`,
      `${SITE}/sitemap-0.xml`,
    ]);
  });

  it('switches to the html tag when a template change touches many pages', () => {
    const changed = Array.from(
      { length: 2800 },
      (_, index) => `page-${index}/index.html`,
    );
    const plan = planPurge(
      { added: [], changed: [...changed, 'rss.xml'], deleted: [] },
      { siteUrl: SITE },
    );
    expect(plan.mode).toBe('html-tag');
    expect(plan.tags).toEqual(['html']);
    // Non-HTML files are still purged one by one; immutable assets never.
    expect(plan.urls).toEqual([`${SITE}/rss.xml`]);
  });

  it('honours an explicit broad purge', () => {
    const plan = planPurge(contentDeploy, { mode: 'html', siteUrl: SITE });
    expect(plan.mode).toBe('html-tag');
    expect(plan.urls.every((url) => !url.endsWith('/'))).toBe(true);
  });

  it('purges html and static tags when .htaccess changed', () => {
    const plan = planPurge(
      { added: [], changed: ['.htaccess'], deleted: [] },
      { siteUrl: SITE },
    );
    expect(plan.tags).toEqual(['html', 'static']);
  });

  it('does nothing when nothing changed', () => {
    expect(
      planPurge({ added: [], changed: [], deleted: [] }, { siteUrl: SITE })
        .mode,
    ).toBe('none');
  });
});

describe('release metadata', () => {
  it('reads the upload time and commit from a release name', () => {
    expect(releaseDate('20261009T095741Z-1f0089b')?.toISOString()).toBe(
      '2026-10-09T09:57:41.000Z',
    );
    expect(releaseCommit('20261009T095741Z-1f0089b-dirty')).toBe('1f0089b');
    expect(releaseDate('not-a-release')).toBeNull();
  });
});

describe('parseSelection', () => {
  // Five releases, number 1 is live.
  it('selects every release except the live one for "a"', () => {
    expect(parseSelection('a', 5, 1)).toEqual({
      indexes: [2, 3, 4, 5],
      kind: 'indexes',
    });
  });

  it('accepts lists and ranges', () => {
    expect(parseSelection('2, 4 3-5', 5, 1)).toEqual({
      indexes: [2, 3, 4, 5],
      kind: 'indexes',
    });
  });

  it('never selects the live release', () => {
    expect(parseSelection('1-3', 5, 1).kind).toBe('invalid');
    expect(parseSelection('1', 5, 1).kind).toBe('invalid');
  });

  it('rejects numbers outside the list and nonsense', () => {
    expect(parseSelection('6', 5, 1).kind).toBe('invalid');
    expect(parseSelection('x', 5, 1).kind).toBe('invalid');
    expect(parseSelection('4-2', 5, 1).kind).toBe('invalid');
  });

  it('treats Enter and "q" as no selection', () => {
    expect(parseSelection('', 5, 1)).toEqual({ kind: 'none' });
    expect(parseSelection('q', 5, 1)).toEqual({ kind: 'none' });
  });
});

describe('social notice', () => {
  const rss = [
    '<rss><channel><title>Samui? Samui!</title><link>https://samui-samui.de/</link>',
    '<item><title>Sirikits Krematorium &amp; der Berg</title><link>https://samui-samui.de/2026/12/neu/</link></item>',
    '<item><title><![CDATA[Älter & bekannt]]></title><link>https://samui-samui.de/2026/11/alt/</link></item>',
    '</channel></rss>',
  ].join('');

  it('reads item titles and links, not the channel', () => {
    expect(parseFeedPosts(rss)).toEqual([
      {
        title: 'Sirikits Krematorium & der Berg',
        url: `${SITE}/2026/12/neu/`,
      },
      { title: 'Älter & bekannt', url: `${SITE}/2026/11/alt/` },
    ]);
  });

  it('keeps only posts whose page is new in the release', () => {
    const posts = parseFeedPosts(rss);
    expect(
      newPostsInRelease(posts, [
        '2026/12/neu/index.html',
        'assets/index.abc123.css',
      ]).map((post) => post.url),
    ).toEqual([`${SITE}/2026/12/neu/`]);
    expect(newPostsInRelease(posts, [])).toEqual([]);
  });
});
