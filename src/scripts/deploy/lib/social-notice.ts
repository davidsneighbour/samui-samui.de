// Colourful reminder at the end of a successful deploy: share new posts on
// social media. Pure helpers are unit-tested in src/test/deploy.test.ts.
//
// New posts are the RSS items whose page did not exist in the previous
// release (ChangeSet.added from rsync). The direct upload strategy does not
// know which files are new, so then the notice has no post list.
import { styleText } from 'node:util';
import { fileToUrlPath } from './purge-plan.ts';

export interface FeedPost {
  title: string;
  url: string;
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  quot: '"',
};

function decodeXml(text: string): string {
  const cdata = /^<!\[CDATA\[([\s\S]*)\]\]>$/.exec(text.trim());
  if (cdata) {
    return cdata[1] as string;
  }
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    const name = String(entity);
    if (name.startsWith('#x') || name.startsWith('#X')) {
      return String.fromCodePoint(Number.parseInt(name.slice(2), 16));
    }
    if (name.startsWith('#')) {
      return String.fromCodePoint(Number.parseInt(name.slice(1), 10));
    }
    return ENTITIES[name.toLowerCase()] ?? match;
  });
}

/** Reads title and link of every <item> in an RSS 2.0 feed. */
export function parseFeedPosts(rss: string): FeedPost[] {
  const posts: FeedPost[] = [];
  for (const [, item] of rss.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = /<title>([\s\S]*?)<\/title>/.exec(item ?? '')?.[1];
    const link = /<link>([\s\S]*?)<\/link>/.exec(item ?? '')?.[1];
    if (title && link) {
      posts.push({ title: decodeXml(title), url: decodeXml(link).trim() });
    }
  }
  return posts;
}

/** Feed posts whose page is new in this release (`added` holds dist/ paths). */
export function newPostsInRelease(
  posts: FeedPost[],
  added: string[],
): FeedPost[] {
  const addedPaths = new Set(
    added.map(fileToUrlPath).filter((urlPath) => urlPath !== null),
  );
  return posts.filter((post) => {
    try {
      return addedPaths.has(new URL(post.url).pathname);
    } catch {
      return false;
    }
  });
}

/** Prints the reminder. Colours are left out when stdout is not a terminal or NO_COLOR is set. */
export function printSocialNotice(posts: FeedPost[]): void {
  const rainbow = [
    'red',
    'yellow',
    'green',
    'cyan',
    'blue',
    'magenta',
  ] as const;
  const bar = Array.from({ length: 60 }, (_, index) =>
    styleText(rainbow[index % rainbow.length] ?? 'red', '━'),
  ).join('');

  console.log(`\n${bar}`);
  console.log(
    styleText(
      ['bold', 'bgMagenta', 'white'],
      '  📣  Deployed! Now POST it to social media.  ',
    ),
  );
  if (posts.length > 0) {
    console.log(styleText('yellow', '\nNew in this release:'));
    for (const post of posts) {
      console.log(`  ${styleText('bold', post.title)}`);
      console.log(`  ${styleText(['cyan', 'underline'], post.url)}`);
    }
  } else {
    console.log(
      styleText(
        'yellow',
        '\nNo new posts found in this release. Share whatever is worth it.',
      ),
    );
  }
  console.log(
    styleText(
      'dim',
      '\nTip: /prepare-link <url> in Claude Code drafts the post.',
    ),
  );
  console.log(bar);
}
