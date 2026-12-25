/**
 * Deterministic public paths for generated social images.
 *
 * Single implementation of the path rules, shared by the page head and by
 * src/scripts/build/build-og-images.ts.
 */

const SOCIAL_IMAGE_URL_ROOT = '/images/social';
export const SOCIAL_IMAGE_OUTPUT_DIR = 'public/images/social';
const SOCIAL_IMAGE_EXT = 'jpg';
/** Dimensions of every Open Graph image. */
export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
/** Instagram feed image: 4:5, the tallest ratio that its publishing API accepts. */
export const INSTAGRAM_IMAGE_WIDTH = 1080;
export const INSTAGRAM_IMAGE_HEIGHT = 1350;
const INSTAGRAM_IMAGE_SUFFIX = '_insta';

const POST_FILE_RE =
  /(?:^|\/)src\/content\/posts\/(\d{4}\/\d{2}\/[^/]+)\/index\.md$/;
const PAGE_RE = /^[a-z0-9-]+$/;

/**
 * Bundle path of a post ('2026/11/example') from its file path. The file path
 * is used and not the collection id, because Astro changes the case of ids.
 */
export function postKeyFromFile(file: string | undefined): string | undefined {
  return POST_FILE_RE.exec(file?.replaceAll('\\', '/') ?? '')?.[1];
}

/**
 * Root-relative public URL for the social image of a post, for example
 * '/images/social/posts/2026/11/example.jpg'.
 */
export function getPostSocialImagePath(
  file: string | undefined,
): string | undefined {
  const key = postKeyFromFile(file);
  return key && `${SOCIAL_IMAGE_URL_ROOT}/posts/${key}.${SOCIAL_IMAGE_EXT}`;
}

/** Repo-relative file of the Open Graph image of a post. */
export function getPostSocialImageFsPath(key: string): string {
  return `${SOCIAL_IMAGE_OUTPUT_DIR}/posts/${key}.${SOCIAL_IMAGE_EXT}`;
}

/** Like the Open Graph image, with '_insta' before the extension. */
export function getPostInstagramImageFsPath(key: string): string {
  return `${SOCIAL_IMAGE_OUTPUT_DIR}/posts/${key}${INSTAGRAM_IMAGE_SUFFIX}.${SOCIAL_IMAGE_EXT}`;
}

function pageImageName(pathname: string): string | undefined {
  const page = pathname.replace(/^\/+|\/+$/g, '');
  return PAGE_RE.test(page) ? `pages/${page}.${SOCIAL_IMAGE_EXT}` : undefined;
}

/**
 * Root-relative public URL for the own social image of a top-level page.
 * Returns undefined for the home page and nested routes.
 */
export function getPageSocialImagePath(pathname: string): string | undefined {
  const name = pageImageName(pathname);
  return name && `${SOCIAL_IMAGE_URL_ROOT}/${name}`;
}

/** Repo-relative file of the social image of a page. */
export function getPageSocialImageFsPath(pathname: string): string | undefined {
  const name = pageImageName(pathname);
  return name && `${SOCIAL_IMAGE_OUTPUT_DIR}/${name}`;
}

/** Root-relative public URL for the fallback social image. */
export function getDefaultSocialImagePath(): string {
  return `${SOCIAL_IMAGE_URL_ROOT}/default.${SOCIAL_IMAGE_EXT}`;
}

/** Repo-relative file of the fallback social image. */
export function getDefaultSocialImageFsPath(): string {
  return `${SOCIAL_IMAGE_OUTPUT_DIR}/default.${SOCIAL_IMAGE_EXT}`;
}
