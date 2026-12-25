/**
 * Content fingerprint for a generated social image.
 *
 * File names are stable (see paths.ts), so the manifest (see manifest.ts)
 * stores a fingerprint to find images that are out of date.
 */

import crypto from 'node:crypto';
import type { TemplateTexts } from './template.ts';

export interface SocialImageFingerprintInput {
  /** All values that the template can show. */
  texts: TemplateTexts;
  /** Hash of the cover or portrait file, or an empty string. */
  imageHash: string;
  width: number;
  height: number;
  /** Hash of the template, from getTemplateVersion(). */
  templateVersion: string;
}

/** Fingerprint of every input that affects the rendered pixels. */
export function computeFingerprint({
  height,
  imageHash,
  templateVersion,
  texts,
  width,
}: SocialImageFingerprintInput): string {
  const payload = JSON.stringify({
    height,
    imageHash,
    templateVersion,
    texts: Object.entries(texts).sort(([a], [b]) => (a < b ? -1 : 1)),
    width,
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}
