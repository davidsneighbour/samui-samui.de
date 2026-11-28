import type { CollectionEntry } from 'astro:content';
import { isPromotable } from './relic';

type PostEntry = CollectionEntry<'posts'>;

/** Keep the full lead plus previews on page one, then continue without gaps. */
export function paginateHomepagePosts<T>(
  posts: readonly T[],
  previewCount: number,
  postsPerPage: number,
): T[][] {
  if (!Number.isInteger(previewCount) || previewCount < 0) {
    throw new RangeError(
      'The homepage preview count must be a non-negative integer.',
    );
  }
  if (!Number.isInteger(postsPerPage) || postsPerPage < 1) {
    throw new RangeError('The archive page size must be a positive integer.');
  }

  const firstPageSize = previewCount + 1;
  const pages = [posts.slice(0, firstPageSize)];
  for (let start = firstPageSize; start < posts.length; start += postsPerPage) {
    pages.push(posts.slice(start, start + postsPerPage));
  }
  return pages;
}

export function orderPostsForHomepage(posts: PostEntry[]): PostEntry[] {
  posts = posts.filter(isPromotable);
  const featuredIndex = posts.findIndex(
    (post) => post.data.options.featured !== false,
  );

  if (featuredIndex <= 0) return posts;

  const featuredPost = posts[featuredIndex];
  if (!featuredPost) return posts;

  return [
    featuredPost,
    ...posts.slice(0, featuredIndex),
    ...posts.slice(featuredIndex + 1),
  ];
}
