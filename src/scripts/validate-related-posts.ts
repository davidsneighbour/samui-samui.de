#!/usr/bin/env -S node

/**
 * Check every post's `related` frontmatter list before a build: each entry
 * must be an existing post ID, not the post itself, not repeated, and not a
 * digital relic; a list holds at most four entries. The build applies the
 * same rules (src/utils/related-posts.ts), so this only finds problems
 * earlier.
 */
import path from 'node:path';
import process from 'node:process';
import { globSync } from 'glob';
import {
  formatManualRelatedIssues,
  type ManualRelatedIssue,
  manualRelatedIssues,
} from '../utils/related-posts-manual.ts';
import { readYamlFrontmatter } from '../utils/taxonomies/frontmatter.ts';

const base = path.join(process.cwd(), 'src/content/posts');
const posts = globSync('**/index.md', { cwd: base })
  .sort()
  .map((file) => {
    const data = readYamlFrontmatter(path.join(base, file));
    const relic = data['relic'];
    return {
      data,
      id: path.dirname(file).split(path.sep).join('/'),
      relic:
        typeof relic === 'object' &&
        relic !== null &&
        'status' in relic &&
        relic.status === 'relic',
    };
  });
const targets = new Map(posts.map(({ id, relic }) => [id, { relic }]));

const issues: ManualRelatedIssue[] = [];
for (const post of posts) {
  const related = post.data['related'];
  if (related === undefined) continue;
  if (
    !Array.isArray(related) ||
    !related.every((id) => typeof id === 'string')
  ) {
    issues.push({
      message: 'must be a list of post IDs',
      post: post.id,
      reference: String(related),
    });
    continue;
  }
  issues.push(...manualRelatedIssues(post.id, related, targets));
}

const message = formatManualRelatedIssues(issues);
if (issues.length > 0) {
  console.error(message);
  process.exitCode = 1;
} else {
  console.log(message);
}
