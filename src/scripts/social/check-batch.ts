import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

interface NetworkPolicy {
  primary: string;
  networks: { id: string; delivery: 'api' | 'setup-required' }[];
}

interface Draft {
  file: string;
  characters: number;
  limit: number | null;
}

interface Article {
  slug: string;
  canonicalUrl: string;
  priority: number;
  publishedAt: string;
  drafts: Record<string, Draft>;
  media: { file: string; altFile: string; source: string };
}

const policyPath = fileURLToPath(
  new URL('../../../.posthaste/networks.json', import.meta.url),
);

async function hasFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

/** Check editorial coverage separately from credentials and API availability. */
export async function checkBatch(
  directory: string,
  configurationPath = policyPath,
): Promise<string[]> {
  const policy: NetworkPolicy = JSON.parse(
    await readFile(configurationPath, 'utf8'),
  );
  const queue: { articles: Article[] } = JSON.parse(
    await readFile(resolve(directory, 'queue.json'), 'utf8'),
  );
  const errors: string[] = [];
  const networks = policy.networks.map(({ id }) => id);
  if (
    !networks.includes(policy.primary) ||
    new Set(networks).size !== networks.length
  ) {
    errors.push(
      'Network policy must have a listed primary network and no duplicate networks.',
    );
  }
  if (!queue.articles.length) errors.push('The batch has no articles.');
  let previous = Number.NEGATIVE_INFINITY;
  for (const [index, article] of queue.articles.entries()) {
    const published = Date.parse(article.publishedAt);
    if (
      !Number.isFinite(published) ||
      published < previous ||
      article.priority !== index + 1
    ) {
      errors.push(
        `${article.slug}: expected original publication order, oldest first.`,
      );
    }
    previous = published;
    for (const network of networks) {
      const draft = article.drafts[network];
      if (!draft || !(await hasFile(resolve(directory, draft.file)))) {
        errors.push(`${article.slug}: missing ${network} draft.`);
        continue;
      }
      const text = (
        await readFile(resolve(directory, draft.file), 'utf8')
      ).trim();
      const count = Array.from(text).length;
      if (!text || !text.includes(article.canonicalUrl)) {
        errors.push(
          `${article.slug}: ${network} needs text and its canonical article URL.`,
        );
      }
      if (
        count !== draft.characters ||
        (draft.limit !== null && count > draft.limit)
      ) {
        errors.push(
          `${article.slug}: ${network} has stale counts or exceeds its draft budget.`,
        );
      }
    }
    for (const network of Object.keys(article.drafts)) {
      if (!networks.includes(network)) {
        errors.push(
          `${article.slug}: ${network} is outside the active network policy.`,
        );
      }
    }
    if (
      !article.media ||
      !(await hasFile(resolve(directory, article.media.file)))
    ) {
      errors.push(`${article.slug}: selected image is missing.`);
    }
    if (
      !article.media ||
      !(await hasFile(resolve(directory, article.media.altFile)))
    ) {
      errors.push(`${article.slug}: selected image alt text is missing.`);
    } else if (
      !(
        await readFile(resolve(directory, article.media.altFile), 'utf8')
      ).trim()
    ) {
      errors.push(`${article.slug}: selected image alt text is empty.`);
    }
  }
  return errors;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    const directory = process.argv[2];
    if (!directory || process.argv.length !== 3) {
      throw new Error(
        'Usage: node src/scripts/social/check-batch.ts <batch-directory>',
      );
    }
    const errors = await checkBatch(directory);
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(
      'Batch complete: all required networks have text, counts, URLs, image, and alt text.',
    );
    console.log('This does not verify account access or publish anything.');
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : 'Batch validation failed.',
    );
    process.exitCode = 1;
  }
}
