import type { CollectionEntry } from 'astro:content';
import {
  orderPostsForHomepage,
  paginateHomepagePosts,
} from '@utils/homepage-posts';
import { describe, expect, it } from 'vitest';

type PostEntry = CollectionEntry<'posts'>;

describe('homepage pagination', () => {
  it.each([0, 1, 10, 11, 12, 30, 31, 32, 51, 52, 103])(
    'keeps all %i posts in order with no duplicates or skipped entries',
    (count) => {
      const posts = Array.from(
        { length: count },
        (_, index) => `post-${index}`,
      );
      const pages = paginateHomepagePosts(posts, 10, 20);

      expect(pages.flat()).toEqual(posts);
      expect(pages[0]).toHaveLength(Math.min(count, 11));
      expect(
        pages.slice(1).every((page) => page.length > 0 && page.length <= 20),
      ).toBe(true);
      expect(pages).toHaveLength(1 + Math.ceil(Math.max(0, count - 11) / 20));
    },
  );

  it('continues at the exact homepage and archive boundaries', () => {
    const posts = Array.from({ length: 52 }, (_, index) => index + 1);
    const pages = paginateHomepagePosts(posts, 10, 20);

    expect(pages.map((page) => [page[0], page.at(-1)])).toEqual([
      [1, 11],
      [12, 31],
      [32, 51],
      [52, 52],
    ]);
    expect(posts).toHaveLength(52);
  });
});

function post(id: string, featured = true): PostEntry {
  return {
    collection: 'posts',
    data: {
      date: new Date('2026-07-24T00:00:00+07:00'),
      options: { featured },
      title: id,
    },
    id,
  } as PostEntry;
}

describe('orderPostsForHomepage', () => {
  it('keeps an already eligible first post in place', () => {
    const posts = [post('first'), post('second', false), post('third')];

    expect(orderPostsForHomepage(posts).map((entry) => entry.id)).toEqual([
      'first',
      'second',
      'third',
    ]);
  });

  it('moves the next eligible post ahead of explicitly unfeatured posts', () => {
    const posts = [
      post('first', false),
      post('second', false),
      post('third'),
      post('fourth'),
    ];

    expect(orderPostsForHomepage(posts).map((entry) => entry.id)).toEqual([
      'third',
      'first',
      'second',
      'fourth',
    ]);
  });
});
