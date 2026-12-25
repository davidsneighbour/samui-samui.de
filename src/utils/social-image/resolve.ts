import fs from 'node:fs';
import path from 'node:path';
import { getDefaultSocialImagePath } from './paths.ts';

/**
 * The generated image, or the default image when it does not exist. Post
 * images are not in Git, so a new checkout has none before the first
 * `npm run build:ogimages`.
 */
export function resolveSocialImagePath(candidate: string | undefined): string {
  return candidate &&
    fs.existsSync(path.join(process.cwd(), 'public', candidate))
    ? candidate
    : getDefaultSocialImagePath();
}
