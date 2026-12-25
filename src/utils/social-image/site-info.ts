/** Site-level values that the social image templates show. */

import fs from 'node:fs';

// Read from disk, because plain Node and Astro need different JSON imports.
const setup = JSON.parse(fs.readFileSync('src/data/setup.json', 'utf8')) as {
  siteDescription: string;
  title: string;
};

export const siteTitle: string = setup.title;
export const siteTagline: string = setup.siteDescription;
export const siteAuthorName = 'Patrick Kollitsch';
