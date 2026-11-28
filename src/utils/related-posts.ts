import type { CollectionEntry } from 'astro:content';
import {
  formatManualRelatedIssues,
  manualRelatedIssues,
  maxRelatedPosts,
} from './related-posts-manual';
import { isPromotable, isRelic } from './relic';
import { getReferenceId } from './taxonomies/entities';

type Post = CollectionEntry<'posts'>;

/** A `related` entry is an Astro reference object; plain IDs also work. */
function postReferenceId(reference: string | { id: string }): string {
  return typeof reference === 'string' ? reference : reference.id;
}
const weights = { ereignisse: 4, orte: 2, personen: 3, themen: 1 } as const;

function keys(post: Post): Map<string, number> {
  const result = new Map<string, number>();
  for (const taxonomy of Object.keys(weights) as (keyof typeof weights)[]) {
    for (const reference of post.data[taxonomy] ?? []) {
      result.set(`${taxonomy}:${getReferenceId(reference)}`, weights[taxonomy]);
    }
  }
  return result;
}

/**
 * Build once per route generation. A post's `related` frontmatter entries
 * come first, in their order; posts that share a taxonomy fill the rest.
 * An invalid `related` entry fails the build.
 */
export function createRelatedPostLookup(posts: Post[]): (post: Post) => Post[] {
  const byId = new Map(posts.map((post) => [post.id, post]));
  const targets = new Map(
    posts.map((post) => [post.id, { relic: isRelic(post) }]),
  );
  const index = new Map<string, Set<Post>>();
  for (const post of posts.filter(isPromotable)) {
    for (const key of keys(post).keys()) {
      const bucket = index.get(key) ?? new Set<Post>();
      bucket.add(post);
      index.set(key, bucket);
    }
  }
  return (post) => {
    const references = (post.data.related ?? []).map(postReferenceId);
    const issues = manualRelatedIssues(post.id, references, targets);
    if (issues.length > 0) throw new Error(formatManualRelatedIssues(issues));
    const manual = references
      .map((reference) => byId.get(reference))
      .filter((related): related is Post => related !== undefined);
    const chosen = new Set([post.id, ...references]);

    const scores = new Map<Post, number>();
    for (const [key, weight] of keys(post)) {
      for (const candidate of index.get(key) ?? []) {
        if (chosen.has(candidate.id)) continue;
        scores.set(candidate, (scores.get(candidate) ?? 0) + weight);
      }
    }
    const automatic = [...scores]
      .sort(
        ([a, aScore], [b, bScore]) =>
          bScore - aScore ||
          b.data.date.valueOf() - a.data.date.valueOf() ||
          (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      )
      .map(([candidate]) => candidate);
    return [...manual, ...automatic].slice(0, maxRelatedPosts);
  };
}
