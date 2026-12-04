import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { checkBatch } from '../scripts/social/check-batch';

const directories: string[] = [];

async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), 'samui-social-batch-'));
  directories.push(directory);
  const policy = JSON.parse(
    await readFile(
      new URL('../../.posthaste/networks.json', import.meta.url),
      'utf8',
    ),
  ) as { networks: { id: string }[] };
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
  return { directory, queue, save };
}

afterEach(async () => {
  await Promise.all(
    directories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true })),
  );
});

describe('required social network coverage', () => {
  it('keeps every tracked batch complete for the active network policy', async () => {
    const root = fileURLToPath(
      new URL('../../.posthaste/drafts/', import.meta.url),
    );
    for (const entry of await readdir(root, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const files = await readdir(join(root, entry.name));
        if (files.includes('queue.json')) {
          expect(await checkBatch(join(root, entry.name))).toEqual([]);
        }
      }
    }
  });

  it('accepts a complete batch without reading credentials or publishing', async () => {
    const { directory } = await fixture();
    expect(await checkBatch(directory)).toEqual([]);
  });

  it.each(['facebook', 'instagram', 'tumblr'])(
    'requires %s despite incomplete API setup',
    async (network) => {
      const { directory, queue, save } = await fixture();
      delete queue.articles[0]!.drafts[network];
      await save();
      expect(await checkBatch(directory)).toContain(
        `example: missing ${network} draft.`,
      );
    },
  );

  it('rejects stale text counts and removed canonical links', async () => {
    const { directory } = await fixture();
    await writeFile(
      join(directory, 'bluesky.txt'),
      'Veränderter Text ohne Link',
    );
    const errors = await checkBatch(directory);
    expect(errors).toContain(
      'example: bluesky needs text and its canonical article URL.',
    );
    expect(errors).toContain(
      'example: bluesky has stale counts or exceeds its draft budget.',
    );
  });

  it('rejects missing selected media and alt text', async () => {
    const { directory } = await fixture();
    await rm(join(directory, 'image.png'));
    await writeFile(join(directory, 'alt.txt'), '');
    expect(await checkBatch(directory)).toEqual([
      'example: selected image is missing.',
      'example: selected image alt text is empty.',
    ]);
  });
});
