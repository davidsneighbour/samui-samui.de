import type { CollectionEntry } from 'astro:content';
import { describe, expect, it } from 'vitest';
import { createRelatedPostLookup } from '../utils/related-posts';
import { manualRelatedIssues } from '../utils/related-posts-manual';

function post(
  id: string,
  data: Record<string, unknown> = {},
): CollectionEntry<'posts'> {
  return {
    collection: 'posts',
    data: {
      date: new Date('2014-05-01T00:00:00+07:00'),
      ereignisse: [],
      feiertage: [],
      legacyImages: 'auto',
      options: { featured: true },
      orte: [],
      personen: [],
      related: [],
      themen: [],
      title: id,
      'wide-layout': false,
      ...data,
    },
    id,
  } as CollectionEntry<'posts'>;
}

describe('related posts', () => {
  it('prioritises event matches, handles Astro references, and excludes self and unrelated posts', () => {
    const current = post('current', {
      ereignisse: ['coup'],
      themen: ['politik'],
    });
    const event = post('event', {
      ereignisse: [{ collection: 'ereignisse', id: 'coup' }],
    });
    const topic = post('topic', {
      date: new Date('2026-01-01'),
      themen: ['politik'],
    });
    expect(
      createRelatedPostLookup([current, topic, post('other'), event])(
        current,
      ).map((p) => p.id),
    ).toEqual(['event', 'topic']);
  });

  it('counts distinct matches once and keeps taxonomy namespaces separate', () => {
    const current = post('current', {
      orte: ['place'],
      personen: ['same', 'same'],
      themen: ['topic'],
    });
    const combined = post('combined', { orte: ['place'], themen: ['topic'] });
    const person = post('person', {
      date: new Date('2013-01-01'),
      personen: ['same', 'same'],
    });
    expect(
      createRelatedPostLookup([
        current,
        person,
        combined,
        post('collision', { themen: ['same'] }),
      ])(current).map((p) => p.id),
    ).toEqual(['combined', 'person']);
  });

  it('limits results to four and sorts ties deterministically without mutating the input', () => {
    const current = post('current', { themen: ['topic'] });
    const posts = ['z', 'b', 'a', 'd', 'c'].map((id) =>
      post(id, { themen: ['topic'] }),
    );
    const original = [...posts];
    expect(createRelatedPostLookup(posts)(current).map((p) => p.id)).toEqual([
      'a',
      'b',
      'c',
      'd',
    ]);
    expect(posts).toEqual(original);
    expect(createRelatedPostLookup(posts)(post('untagged'))).toEqual([]);
  });

  it('shows frontmatter entries first, in order, and fills the rest with taxonomy matches', () => {
    const current = post('current', {
      related: ['manual-b', { collection: 'posts', id: 'manual-a' }],
      themen: ['topic'],
    });
    const posts = [
      current,
      post('manual-a'),
      post('manual-b', { themen: ['topic'] }),
      ...['t1', 't2', 't3'].map((id) => post(id, { themen: ['topic'] })),
    ];
    expect(createRelatedPostLookup(posts)(current).map((p) => p.id)).toEqual([
      'manual-b',
      'manual-a',
      't1',
      't2',
    ]);
  });

  it('fails the build for an invalid frontmatter entry', () => {
    const relic = post('relic', {
      relic: { reason: 'lost-content', reviewed: new Date(), status: 'relic' },
    });
    for (const related of [['missing'], ['current'], ['relic']]) {
      const current = post('current', { related });
      expect(() => createRelatedPostLookup([current, relic])(current)).toThrow(
        /Related posts: 1 issue/,
      );
    }
  });
});

describe('related posts frontmatter rules', () => {
  const posts = new Map([
    ['2006/11/fu-noi', { relic: false }],
    ['2006/11/other', { relic: false }],
    ['2005/01/relic', { relic: true }],
  ]);

  it('accepts existing, distinct, promotable post IDs', () => {
    expect(
      manualRelatedIssues('2006/11/fu-noi', ['2006/11/other'], posts),
    ).toEqual([]);
  });

  it('reports unknown, self, repeated, relic, and too many entries', () => {
    const issues = manualRelatedIssues(
      '2006/11/fu-noi',
      [
        '2006/11/other',
        '2006/11/other',
        '2006/11/fu-noi',
        '2005/01/relic',
        'fu-noi',
      ],
      posts,
    );
    expect(issues.map((issue) => issue.message)).toEqual([
      'lists 5 related posts; the maximum is 4',
      'is listed more than once',
      'is the post itself',
      'is a digital relic',
      expect.stringContaining('is not a post ID'),
    ]);
  });
});
