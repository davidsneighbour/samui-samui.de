import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The site icons are copies of the island logo kit's web set
// (documentation/components/logo-kit.md#website-integration). The kit is the
// source; these checks fail when a regenerated kit is not copied again.
const root = process.cwd();
const kit = join(root, 'src/assets/brand/samui/web');
const served = join(root, 'public/assets/brand/samui');

const copies: [string, string][] = [
  ...[
    'favicon.svg',
    'favicon-16.png',
    'favicon-32.png',
    'favicon-48.png',
    'favicon.ico',
    'apple-touch-icon.png',
    'icon-192.png',
    'icon-512.png',
    'maskable-512.png',
    'site.webmanifest',
  ].map((name): [string, string] => [join(kit, name), join(served, name)]),
  [join(kit, 'favicon.ico'), join(root, 'public/favicon.ico')],
  [join(kit, 'icon-192.png'), join(root, 'public/icon-192x192.png')],
  [join(kit, 'icon-512.png'), join(root, 'public/icon-512x512.png')],
];

describe('site icons', () => {
  it.each(copies)('%s is served unchanged as %s', (source, copy) => {
    expect(readFileSync(copy).equals(readFileSync(source))).toBe(true);
  });

  it('the page head links only the kit icons', () => {
    const head = readFileSync(
      join(root, 'src/components/layout/head/BaseHead.astro'),
      'utf8',
    );
    const links = [...head.matchAll(/href="(\/assets\/brand\/samui\/[^"]+)"/g)]
      .map((match) => match[1])
      .filter((href): href is string => href !== undefined);
    expect(links).toEqual([
      '/assets/brand/samui/favicon.svg',
      '/assets/brand/samui/favicon-32.png',
      '/assets/brand/samui/favicon.ico',
      '/assets/brand/samui/apple-touch-icon.png',
      '/assets/brand/samui/site.webmanifest',
    ]);
    for (const href of links)
      expect(existsSync(join(root, 'public', href))).toBe(true);
    expect(head).not.toContain('/images/favicon/');
  });
});
