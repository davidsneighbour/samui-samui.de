#!/usr/bin/env node
/**
 * Generate the social images: an Open Graph and an Instagram image for every
 * post, the images for the pages in src/utils/social-image/pages.ts, and the
 * site default. See documentation/features/social-images.md.
 *
 * Usage:
 *   node src/scripts/build/build-og-images.ts
 *     → generate missing and outdated images, delete images of removed posts
 *   node src/scripts/build/build-og-images.ts --force
 *     → generate every image
 *   node src/scripts/build/build-og-images.ts --check
 *     → write nothing; exit with an error when an image is missing or outdated
 *   node src/scripts/build/build-og-images.ts --file=src/content/posts/2026/11/example/index.md
 *     → generate the images of this post only; repeat the option for more posts
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isMainThread,
  parentPort,
  Worker,
  workerData,
} from 'node:worker_threads';
import { globSync } from 'glob';
import { formatDate } from '../../utils/dates.ts';
import { computeFingerprint } from '../../utils/social-image/fingerprint.ts';
import {
  renderSocialImage,
  toBackgroundImageSrc,
  toPortraitSrc,
} from '../../utils/social-image/generate.ts';
import {
  readManifest,
  writeManifest,
} from '../../utils/social-image/manifest.ts';
import { socialImagePages } from '../../utils/social-image/pages.ts';
import {
  getDefaultSocialImageFsPath,
  getPageSocialImageFsPath,
  getPostInstagramImageFsPath,
  getPostSocialImageFsPath,
  INSTAGRAM_IMAGE_HEIGHT,
  INSTAGRAM_IMAGE_WIDTH,
  postKeyFromFile,
  SOCIAL_IMAGE_HEIGHT,
  SOCIAL_IMAGE_OUTPUT_DIR,
  SOCIAL_IMAGE_WIDTH,
} from '../../utils/social-image/paths.ts';
import {
  siteAuthorName,
  siteDefaultImageKey,
  siteTitle,
} from '../../utils/social-image/site-info.ts';
import {
  getTemplateVersion,
  type TemplateImages,
  type TemplateName,
  type TemplateTexts,
} from '../../utils/social-image/template.ts';
import { readYamlFrontmatter } from '../../utils/taxonomies/frontmatter.ts';

const MAX_WORKERS = 8;
const MIN_IMAGES_PER_WORKER = 25;

interface CliOptions {
  force: boolean;
  check: boolean;
  /** Repo-relative post files, or null for all posts. */
  files: string[] | null;
}

export function parseArgs(argv: readonly string[]): CliOptions {
  const files: string[] = [];
  for (const arg of argv) {
    if (arg.startsWith('--file=')) {
      const file = path.resolve(process.cwd(), arg.slice('--file='.length));
      files.push(path.relative(process.cwd(), file).replaceAll('\\', '/'));
    } else if (arg !== '--force' && arg !== '--check') {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return {
    check: argv.includes('--check'),
    files: files.length > 0 ? files : null,
    force: argv.includes('--force'),
  };
}

/** Title as plain text: some post titles contain HTML tags. */
export function toPlainTitle(title: unknown): string {
  const text = typeof title === 'string' ? title : String(title ?? '');
  return (
    text
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || siteTitle
  );
}

/** The image cover beside the post, or the default image. */
export function resolveCoverFile(cover: unknown, postFile: string): string {
  if (
    typeof cover === 'object' &&
    cover !== null &&
    'type' in cover &&
    cover.type === 'image' &&
    'src' in cover &&
    typeof cover.src === 'string' &&
    cover.src.trim()
  ) {
    return path.posix.join(path.posix.dirname(postFile), cover.src.trim());
  }
  return siteDefaultImageKey;
}

/** All placeholders that a template can use. */
function templateTexts(values: {
  title: string;
  byline?: string;
  date?: string;
}): TemplateTexts {
  return {
    author: siteAuthorName,
    byline: '',
    date: '',
    'site-title': siteTitle,
    ...values,
  };
}

interface ImageJob {
  fsPath: string;
  template: TemplateName;
  width: number;
  height: number;
  texts: TemplateTexts;
  /** Repo-relative file of the cover or portrait. */
  imageFile?: string;
}

/** The same painting is behind most posts, so prepare it once per size. */
const defaultBackgrounds = new Map<string, Promise<string>>();

function loadBackground(
  file: string,
  width: number,
  height: number,
): Promise<string> {
  if (file !== siteDefaultImageKey) {
    return toBackgroundImageSrc(file, width, height);
  }
  const key = `${width}x${height}`;
  let background = defaultBackgrounds.get(key);
  if (!background) {
    background = toBackgroundImageSrc(file, width, height);
    defaultBackgrounds.set(key, background);
  }
  return background;
}

async function loadImages({
  height,
  imageFile,
  template,
  width,
}: ImageJob): Promise<TemplateImages> {
  if (!imageFile) return {};
  return template === 'portrait'
    ? { portrait: await toPortraitSrc(imageFile) }
    : { cover: await loadBackground(imageFile, width, height) };
}

export function postImageJobs(
  file: string,
  data: Readonly<Record<string, unknown>>,
): ImageJob[] {
  const key = postKeyFromFile(file);
  if (!key) throw new Error(`Not a post file: ${file}`);
  const date = new Date(String(data['date']));
  if (Number.isNaN(date.valueOf())) {
    throw new Error(`${file} has no valid date.`);
  }
  const imageFile = resolveCoverFile(data['cover'], file);
  const texts = templateTexts({
    date: formatDate(date),
    title: toPlainTitle(data['title']),
  });
  const job = (
    fsPath: string,
    template: TemplateName,
    width: number,
    height: number,
  ): ImageJob => ({
    fsPath,
    height,
    imageFile,
    template,
    texts,
    width,
  });
  return [
    job(
      getPostSocialImageFsPath(key),
      'post',
      SOCIAL_IMAGE_WIDTH,
      SOCIAL_IMAGE_HEIGHT,
    ),
    // Published, but not in the page metadata: posting tools make its address
    // from the address of the Open Graph image.
    job(
      getPostInstagramImageFsPath(key),
      'post-instagram',
      INSTAGRAM_IMAGE_WIDTH,
      INSTAGRAM_IMAGE_HEIGHT,
    ),
  ];
}

function siteImageJobs(): ImageJob[] {
  const size = { height: SOCIAL_IMAGE_HEIGHT, width: SOCIAL_IMAGE_WIDTH };
  const pages = socialImagePages.map(
    ({ byline, file, page, portrait }): ImageJob => {
      const fsPath = getPageSocialImageFsPath(page);
      if (!fsPath) throw new Error(`Invalid page for a social image: ${page}`);
      const title = toPlainTitle(readYamlFrontmatter(file)['title']);
      return {
        ...size,
        fsPath,
        imageFile: portrait,
        template: 'portrait',
        texts: templateTexts({ byline, title }),
      };
    },
  );
  return [
    {
      ...size,
      fsPath: getDefaultSocialImageFsPath(),
      template: 'default',
      texts: templateTexts({ title: siteTitle }),
    },
    ...pages,
  ];
}

const fileHashes = new Map<string, string>();

function hashFile(file: string | undefined): string {
  if (!file) return '';
  let hash = fileHashes.get(file);
  if (hash === undefined) {
    hash = crypto
      .createHash('sha256')
      .update(fs.readFileSync(file))
      .digest('hex');
    fileHashes.set(file, hash);
  }
  return hash;
}

function writeImageAtomic(file: string, buffer: Buffer): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(temporary, buffer);
  fs.renameSync(temporary, file);
}

function jobFingerprint(job: ImageJob): string {
  return computeFingerprint({
    height: job.height,
    imageHash: hashFile(job.imageFile),
    templateVersion: getTemplateVersion(job.template),
    texts: job.texts,
    width: job.width,
  });
}

/** Render images one after the other. Runs in the main thread or a worker. */
async function renderJobs(
  jobs: readonly ImageJob[],
  onDone: (fsPath: string) => void,
): Promise<void> {
  for (const job of jobs) {
    const images = await loadImages(job);
    writeImageAtomic(job.fsPath, await renderSocialImage({ ...job, images }));
    onDone(job.fsPath);
  }
}

/**
 * Resvg blocks its thread, so a long list is divided between workers. A short
 * list is faster without them.
 */
async function renderInParallel(
  jobs: readonly ImageJob[],
  onDone: (fsPath: string) => void,
): Promise<void> {
  const count = Math.min(
    MAX_WORKERS,
    Math.max(1, Math.floor(availableParallelism() / 2)),
    Math.ceil(jobs.length / MIN_IMAGES_PER_WORKER),
  );
  if (count <= 1) return renderJobs(jobs, onDone);
  const workers: Worker[] = [];
  try {
    await Promise.all(
      Array.from({ length: count }, (_, index) => {
        const worker = new Worker(new URL(import.meta.url), {
          workerData: jobs.filter(
            (_job, position) => position % count === index,
          ),
        });
        workers.push(worker);
        return new Promise<void>((resolve, reject) => {
          worker.on('message', onDone);
          worker.on('error', reject);
          worker.on('exit', (code) =>
            code === 0
              ? resolve()
              : reject(new Error(`Image worker stopped with code ${code}.`)),
          );
        });
      }),
    );
  } finally {
    await Promise.all(workers.map((worker) => worker.terminate()));
  }
}

/** Images in the output folder that belong to no post. */
export function computeOrphans(
  validPaths: ReadonlySet<string>,
  existingFiles: readonly string[],
): string[] {
  return existingFiles.filter((file) => !validPaths.has(file));
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const manifest = readManifest();

  const allFiles = globSync('src/content/posts/**/index.md', { posix: true });
  const known = new Set(allFiles);
  for (const file of opts.files ?? []) {
    if (!known.has(file)) throw new Error(`--file is not a post: ${file}`);
  }
  const jobs = (opts.files ?? allFiles.sort()).flatMap((file) =>
    postImageJobs(file, readYamlFrontmatter(file)),
  );
  if (!opts.files) jobs.push(...siteImageJobs());

  const problems: string[] = [];
  const fingerprints = new Map<string, string>();
  const pending = jobs.filter((job) => {
    const { fsPath } = job;
    const fingerprint = jobFingerprint(job);
    fingerprints.set(fsPath, fingerprint);
    const exists = fs.existsSync(fsPath);
    const current = exists && manifest[fsPath]?.fingerprint === fingerprint;
    if (!current)
      problems.push(`${exists ? 'outdated' : 'missing'}: ${fsPath}`);
    return !current || opts.force;
  });

  let generated = 0;
  if (!opts.check) {
    try {
      await renderInParallel(pending, (fsPath) => {
        manifest[fsPath] = {
          fingerprint: fingerprints.get(fsPath) ?? '',
          generatedAt: new Date().toISOString(),
        };
        generated++;
        if (generated % 500 === 0) {
          console.log(`  ${generated} of ${pending.length} images generated …`);
        }
      });
    } finally {
      // Keep the finished images when one of them fails.
      writeManifest(manifest);
    }
  }

  let orphans: string[] = [];
  if (!opts.files) {
    orphans = computeOrphans(
      new Set(jobs.map((job) => job.fsPath)),
      globSync(`${SOCIAL_IMAGE_OUTPUT_DIR}/posts/**/*.jpg`, { posix: true }),
    );
  }

  if (opts.check) {
    problems.push(...orphans.map((file) => `no post: ${file}`));
    if (problems.length > 0) {
      console.error(problems.join('\n'));
      console.error(
        `\n✖ ${problems.length} social image problem(s). Run \`npm run build:ogimages\`.`,
      );
      process.exitCode = 1;
      return;
    }
    console.log(`✔ All ${jobs.length} social images are current.`);
    return;
  }

  for (const file of orphans) {
    fs.rmSync(file);
    delete manifest[file];
  }
  if (orphans.length > 0) writeManifest(manifest);
  console.log(
    `✔ Social images: ${generated} generated, ${jobs.length - generated} unchanged, ${orphans.length} deleted.`,
  );
}

if (process.argv[1] !== fileURLToPath(import.meta.url)) {
  // Imported by a test.
} else if (!isMainThread) {
  await renderJobs(workerData as ImageJob[], (fsPath) =>
    parentPort?.postMessage(fsPath),
  );
} else {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
