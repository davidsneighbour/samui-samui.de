/**
 * Rules for the `related` frontmatter list of a post: an ordered list of
 * post IDs (the folder path under src/content/posts/, for example
 * `2006/11/fu-noi`) that show first under "Verwandte Beiträge".
 *
 * This module has no Astro imports, so both the build
 * (src/utils/related-posts.ts) and `npm run validate:related-posts` use it.
 */

/** Related links shown per post: manual entries first, then automatic ones. */
export const maxRelatedPosts = 4;

export interface RelatedTarget {
  /** True for a digital relic; relics are never promoted as related posts. */
  relic: boolean;
}

export interface ManualRelatedIssue {
  post: string;
  reference: string;
  message: string;
}

/** Return every problem with one post's `related` list. */
export function manualRelatedIssues(
  postId: string,
  references: readonly string[],
  posts: ReadonlyMap<string, RelatedTarget>,
): ManualRelatedIssue[] {
  const issues: ManualRelatedIssue[] = [];
  const issue = (reference: string, message: string): void => {
    issues.push({ message, post: postId, reference });
  };
  if (references.length > maxRelatedPosts) {
    issue(
      references.join(', '),
      `lists ${references.length} related posts; the maximum is ${maxRelatedPosts}`,
    );
  }
  const seen = new Set<string>();
  for (const reference of references) {
    if (seen.has(reference)) {
      issue(reference, 'is listed more than once');
      continue;
    }
    seen.add(reference);
    if (reference === postId) {
      issue(reference, 'is the post itself');
      continue;
    }
    const target = posts.get(reference);
    if (!target) {
      issue(
        reference,
        'is not a post ID (use the folder path under src/content/posts/, for example 2006/11/fu-noi)',
      );
      continue;
    }
    if (target.relic) issue(reference, 'is a digital relic');
  }
  return issues;
}

export function formatManualRelatedIssues(
  issues: readonly ManualRelatedIssue[],
): string {
  if (issues.length === 0) return 'Related posts: no issues found.';
  return [
    `Related posts: ${issues.length} issue(s) in "related" frontmatter:`,
    ...issues.map(
      ({ message, post, reference }) => `  ${post}: "${reference}" ${message}`,
    ),
  ].join('\n');
}
