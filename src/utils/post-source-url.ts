import { getPostDateParts } from './dates.ts';

/** Frontmatter fields that decide a post's public path. */
export interface PostUrlFrontmatter {
  date: string | Date;
  slug?: string | undefined;
  url?: string | undefined;
}

/**
 * Resolve a post's public path from raw frontmatter and its bundle path,
 * for Node scripts that read Markdown files without `astro:content`.
 * Mirrors `getPostUrl()` in `posts.ts`: an explicit `url` wins, otherwise
 * `/:year/:month/:slug/` from the Bangkok calendar date and the folder slug.
 */
export function getPostUrlFromFrontmatter(
  data: PostUrlFrontmatter,
  file: string,
): string {
  const explicit = data.url?.trim();
  if (explicit) return explicit.endsWith('/') ? explicit : `${explicit}/`;
  const { year, monthPadded } = getPostDateParts(new Date(data.date));
  const slug = data.slug ?? file.replace(/\\/g, '/').split('/').at(-2);
  return `/${year}/${monthPadded}/${slug}/`;
}
