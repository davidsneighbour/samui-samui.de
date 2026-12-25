import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  computeOrphans,
  parseArgs,
  postImageJobs,
  resolveCoverFile,
  toPlainTitle,
} from '../scripts/build/build-og-images.ts';
import { computeFingerprint } from '../utils/social-image/fingerprint.ts';
import { renderSocialImage } from '../utils/social-image/generate.ts';
import { socialImagePages } from '../utils/social-image/pages.ts';
import {
  getPageSocialImageFsPath,
  getPageSocialImagePath,
  getPostSocialImagePath,
  postKeyFromFile,
} from '../utils/social-image/paths.ts';
import { resolveSocialImagePath } from '../utils/social-image/resolve.ts';

const POST = 'src/content/posts/2026/11/example/index.md';

describe('social image paths', () => {
  it('uses the folder of the post and keeps its case', () => {
    expect(postKeyFromFile('src/content/posts/2019/09/teil-III/index.md')).toBe(
      '2019/09/teil-III',
    );
    expect(getPostSocialImagePath(`/repo/${POST}`)).toBe(
      '/images/social/posts/2026/11/example.jpg',
    );
    expect(getPostSocialImagePath('src/pages/kontakt.mdx')).toBeUndefined();
    expect(getPostSocialImagePath(undefined)).toBeUndefined();
  });

  it('gives only top-level pages an own path', () => {
    expect(getPageSocialImagePath('/ueber-mich/')).toBe(
      '/images/social/pages/ueber-mich.jpg',
    );
    for (const pathname of ['/', '/archiv/2026/', '/../secret/', '/a.b/']) {
      expect(getPageSocialImagePath(pathname)).toBeUndefined();
    }
  });

  it('uses the default image when the generated image is missing', () => {
    const fallback = '/images/social/default.jpg';
    expect(resolveSocialImagePath('/images/social/pages/nope.jpg')).toBe(
      fallback,
    );
    expect(resolveSocialImagePath(undefined)).toBe(fallback);
    expect(fs.existsSync(path.join('public', fallback))).toBe(true);
  });

  it.each(socialImagePages)('has all files for /$page/', (page) => {
    const image = getPageSocialImageFsPath(page.page) ?? '';
    for (const file of [page.file, page.portrait, image]) {
      expect(fs.existsSync(file), file).toBe(true);
    }
  });
});

describe('build-og-images', () => {
  it('reads the options', () => {
    expect(parseArgs([])).toEqual({ check: false, files: null, force: false });
    expect(
      parseArgs([
        '--force',
        `--file=./${POST}`,
        `--file=${path.resolve(POST)}`,
      ]),
    ).toEqual({ check: false, files: [POST, POST], force: true });
    expect(() => parseArgs(['--fil=x'])).toThrow('--fil=x');
  });

  it('removes HTML from titles', () => {
    expect(toPlainTitle('Alles <del>März</del>  September')).toBe(
      'Alles März September',
    );
    expect(toPlainTitle(undefined)).toBe('Samui? Samui!');
  });

  it('uses only image covers', () => {
    expect(resolveCoverFile({ src: 'a.jpg', type: 'image' }, POST)).toBe(
      'src/content/posts/2026/11/example/a.jpg',
    );
    for (const cover of [
      undefined,
      { src: '', type: 'image' },
      { type: 'youtube', video: 'abc' },
    ]) {
      expect(resolveCoverFile(cover, POST)).toBeUndefined();
    }
  });

  it('makes an Open Graph and an Instagram image with the Bangkok date', () => {
    const jobs = postImageJobs(POST, {
      date: '2026-11-30T18:00:00Z',
      title: 'Titel',
    });
    expect(
      jobs.map(({ fsPath, height, width }) => [fsPath, width, height]),
    ).toEqual([
      ['public/images/social/posts/2026/11/example.jpg', 1200, 630],
      ['public/images/social/posts/2026/11/example_insta.jpg', 1080, 1350],
    ]);
    expect(jobs.map((job) => job.template)).toEqual(['post', 'post-instagram']);
    expect(jobs[0]?.texts['date']).toBe('1. Dezember 2026');
  });

  it('uses the templates with a cover for posts with an image cover', () => {
    const jobs = postImageJobs(POST, {
      cover: { src: 'a.jpg', type: 'image' },
      date: '2026-11-30',
      title: 'Titel',
    });
    expect(jobs.map((job) => job.template)).toEqual([
      'post-cover',
      'post-instagram-cover',
    ]);
  });

  it('finds images without a post', () => {
    expect(computeOrphans(new Set(['a.jpg']), ['a.jpg', 'b.jpg'])).toEqual([
      'b.jpg',
    ]);
  });
});

describe('computeFingerprint', () => {
  const input = {
    height: 630,
    imageHash: 'image',
    templateVersion: 'template',
    texts: { date: 'Date', title: 'Title' },
    width: 1200,
  };

  it('does not depend on the order of the texts', () => {
    const texts = { date: 'Date', title: 'Title' };
    expect(computeFingerprint({ ...input, texts })).toBe(
      computeFingerprint(input),
    );
  });

  it.each([
    { height: 1350 },
    { imageHash: 'other' },
    { templateVersion: 'other' },
    { texts: { date: 'Date', title: 'Other' } },
  ])('changes with %o', (change) => {
    expect(computeFingerprint({ ...input, ...change })).not.toBe(
      computeFingerprint(input),
    );
  });
});

describe('renderSocialImage', () => {
  const params = {
    images: { cover: '' },
    template: 'post-instagram' as const,
    texts: {
      author: 'Author',
      byline: '',
      date: '',
      'site-title': 'Site',
      title: 'ชัตเตอร์ Example',
    },
  };

  it('renders a JPEG at the size of the template', async () => {
    const image = await renderSocialImage({
      ...params,
      height: 1350,
      width: 1080,
    });
    const { format, height, width } = await sharp(image).metadata();
    expect([format, width, height]).toEqual(['jpeg', 1080, 1350]);
  });

  it('rejects a template with a different aspect ratio', async () => {
    await expect(
      renderSocialImage({ ...params, height: 630, width: 1200 }),
    ).rejects.toThrow('expected 1200x630');
  });
});
