/**
 * Standalone pages with their own social image. All other pages use the
 * default image. The title comes from the frontmatter of the page.
 */
export interface SocialImagePage {
  /** Text below the title. A line break starts a new line. */
  readonly byline: string;
  /** Repo-relative Markdown file of the page. */
  readonly file: string;
  /** Route without slashes, for example 'ueber-mich'. */
  readonly page: string;
  /** Repo-relative square image, shown in a circle beside the title. */
  readonly portrait: string;
}

export const socialImagePages: readonly SocialImagePage[] = [
  {
    byline: 'Patrick Kollitsch\nSeit 2005 auf Koh Samui, Thailand',
    file: 'src/pages/ueber-mich.mdx',
    page: 'ueber-mich',
    portrait: 'src/content/sitewide/authorfooter/patrick-kollitsch.jpg',
  },
];
