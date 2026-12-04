import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkBatch } from '../scripts/social/check-batch';

const directories: string[] = [];

async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), 'samui-social-batch-'));
  directories.push(directory);
  const policy = {
    networks: [
      'mastodon',
      'bluesky',
      'threads',
      'facebook',
      'instagram',
      'reddit',
      'tumblr',
    ].map((id) => ({ delivery: 'api', id })),
    primary: 'mastodon',
  };
  const policyFile = join(directory, 'network-policy.json');
  await writeFile(policyFile, JSON.stringify(policy));
  const url = 'https://samui-samui.de/2026/12/example/';
  const text = `Ein Beitrag.\n\n${url}`;
  const drafts = Object.fromEntries(
    policy.networks.map(({ id }) => [
      id,
      { characters: text.length, file: `${id}.txt`, limit: 500 },
    ]),
  );
  await Promise.all(
    Object.values(drafts).map(({ file }) =>
      writeFile(join(directory, file), text),
    ),
  );
  await writeFile(join(directory, 'image.png'), 'image fixture');
  await writeFile(join(directory, 'alt.txt'), 'Bildbeschreibung');
  const queue = {
    articles: [
      {
        canonicalUrl: url,
        drafts,
        media: { altFile: 'alt.txt', file: 'image.png', source: 'og:image' },
        priority: 1,
        publishedAt: '2026-12-02T15:45:00+07:00',
        slug: 'example',
      },
    ],
  };
  const save = () =>
    writeFile(join(directory, 'queue.json'), JSON.stringify(queue));
  await save();
  return { directory, policyFile, queue, save };
}

afterEach(async () => {
  await Promise.all(
    directories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true })),
  );
});

describe('required social network coverage', () => {
  it('accepts a complete batch without reading credentials or publishing', async () => {
    const { directory, policyFile } = await fixture();
    expect(await checkBatch(directory, policyFile)).toEqual([]);
  });

  it.each(['facebook', 'instagram', 'tumblr'])(
    'requires %s despite incomplete API setup',
    async (network) => {
      const { directory, policyFile, queue, save } = await fixture();
      delete queue.articles[0]!.drafts[network];
      await save();
      expect(await checkBatch(directory, policyFile)).toContain(
        `example: missing ${network} draft.`,
      );
    },
  );

  it('rejects stale text counts and removed canonical links', async () => {
    const { directory, policyFile } = await fixture();
    await writeFile(
      join(directory, 'bluesky.txt'),
      'Veränderter Text ohne Link',
    );
    const errors = await checkBatch(directory, policyFile);
    expect(errors).toContain(
      'example: bluesky needs text and its canonical article URL.',
    );
    expect(errors).toContain(
      'example: bluesky has stale counts or exceeds its draft budget.',
    );
  });

  it('rejects missing selected media and alt text', async () => {
    const { directory, policyFile } = await fixture();
    await rm(join(directory, 'image.png'));
    await writeFile(join(directory, 'alt.txt'), '');
    expect(await checkBatch(directory, policyFile)).toEqual([
      'example: selected image is missing.',
      'example: selected image alt text is empty.',
    ]);
  });
});
