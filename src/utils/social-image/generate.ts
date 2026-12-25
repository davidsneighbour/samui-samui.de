/**
 * Rendering pipeline for social images: SVG template -> Resvg -> Sharp.
 *
 * Returns image bytes and does not write files. Used only by
 * src/scripts/build/build-og-images.ts; pages link to the generated files.
 */

import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import {
  fillTemplate,
  fontOptions,
  readTemplate,
  type TemplateImages,
  type TemplateName,
  type TemplateTexts,
} from './template.ts';

const JPEG_OPTIONS = { mozjpeg: true, quality: 80 } as const;

/**
 * Prepare a background image as data URL. It is large enough to cover the
 * output, but not cropped: the template decides which part is visible.
 */
export async function toBackgroundImageSrc(
  file: string,
  width: number,
  height: number,
): Promise<string> {
  const out = await sharp(path.resolve(process.cwd(), file))
    .rotate()
    .resize({ fit: 'outside', height, width, withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg(JPEG_OPTIONS)
    .toBuffer();
  return `data:image/jpeg;base64,${out.toString('base64')}`;
}

/** Read a local image as a PNG data URL, so that its transparency survives. */
export async function toPortraitSrc(file: string): Promise<string> {
  const out = await sharp(path.resolve(process.cwd(), file)).png().toBuffer();
  return `data:image/png;base64,${out.toString('base64')}`;
}

export interface RenderSocialImageParams {
  template: TemplateName;
  texts: TemplateTexts;
  images?: TemplateImages;
  width: number;
  height: number;
}

/** Render a social image and return its JPEG bytes. */
export async function renderSocialImage({
  template,
  texts,
  images = {},
  width,
  height,
}: RenderSocialImageParams): Promise<Buffer> {
  const svg = fillTemplate(readTemplate(template), texts, images);
  const rendered = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: fontOptions,
  }).render();
  if (rendered.width !== width || rendered.height !== height) {
    throw new Error(
      `Template ${template}.svg renders at ${rendered.width}x${rendered.height}, expected ${width}x${height}. Keep the page size of the template.`,
    );
  }
  // The templates cover the whole page, so the alpha channel has no function.
  return sharp(rendered.pixels, { raw: { channels: 4, height, width } })
    .removeAlpha()
    .jpeg(JPEG_OPTIONS)
    .toBuffer();
}
