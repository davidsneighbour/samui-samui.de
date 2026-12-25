/** Site-level values that the social image templates show. */

import fs from 'node:fs';

// Read from disk, because plain Node and Astro need different JSON imports.
const setup = JSON.parse(fs.readFileSync('src/data/setup.json', 'utf8')) as {
  title: string;
};

export const siteTitle: string = setup.title;
export const siteAuthorName = 'Patrick Kollitsch';
/** Background for posts without an image cover: the masthead painting. */
export const siteDefaultImageKey = 'src/assets/images/header-201906.jpg';
