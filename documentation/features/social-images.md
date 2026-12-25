# Social images

Every page has an image for link previews (`og:image` and `twitter:image`), and every post also has an image for Instagram. The design is in SVG templates in `src/templates/social-images/`, which you can edit in Inkscape or in a text editor. `npm run build:ogimages` puts the title, the date, and the cover of each page into the template and writes JPEG files. The generator is a port of the one in the kollitsch.dev repository. The design follows the [Social images section of DESIGN.md](../../DESIGN.md#social-images).

| Template | Size | Used for | Output below `public/images/social/` |
| --- | --- | --- | --- |
| `post.svg`, `post-cover.svg` | 1200 × 630 | link preview of every post | `posts/<year>/<month>/<folder>.jpg` |
| `post-instagram.svg`, `post-instagram-cover.svg` | 1080 × 1350 (4:5) | Instagram image of every post | `posts/<year>/<month>/<folder>_insta.jpg` |
| `portrait.svg` | 1200 × 630 | pages in `src/utils/social-image/pages.ts`, for example `/ueber-mich/` | `pages/<page>.jpg` |
| `default.svg` | 1200 × 630 | all other pages | `default.jpg` |

Posts with an image cover use the `-cover` templates. Posts without a cover or with a video cover use the templates without it.

4:5 is the tallest ratio that the Instagram adapter accepts (see [Facebook and Instagram publishing](../meta-publishing.md)). No page links to the Instagram images and they are not in the meta tags, because a second `og:image` could make other networks show the portrait image. Their address is the `og:image` address with `_insta` before the extension.

## Commands

```bash
npm run build:ogimages              # missing and outdated images; deletes images of removed posts
npm run build:ogimages -- --force   # all images
npm run build:ogimages -- --check   # writes nothing; fails when an image is missing or outdated
npm run build:ogimages -- --file=src/content/posts/2026/11/example/index.md  # one post
```

`npm run build` runs the first command before `astro build`. Git ignores the post images, because the archive has about 2,060 posts and every template change would add about 220 MB to the history. `default.jpg` and the images in `pages/` are in Git: commit them after a change to their template, title, or portrait.

A manifest in `.cache/social-images/` stores a fingerprint of the texts, the cover file, the template, and the fonts, so an unchanged image is not generated again. Long runs use up to eight worker threads. After a change in the rendering code that alters the images, increase `RENDERER_VERSION` in `src/utils/social-image/template.ts`.

`BaseHead.astro` uses the default image when the image of a page does not exist, for example for a new post in the development server before the command ran.

## Change a template

1. Install the fonts from `src/templates/social-images/fonts/` on your system, so that Inkscape shows the correct letters.
2. Edit and save the template. Keep the page size.
3. Generate one post with `--file` to see the result. Use a post with a short title and one with a long title.
4. Run `npm run build:ogimages` to see a change in `portrait.svg` or `default.svg`, and commit the changed files.

Biome does not format the templates, so a file saved by Inkscape passes the commit checks.

## Placeholders

A placeholder in a text element is replaced with the value of the page. You can put other text around it, for example `von {author}`. An element is removed when all of its placeholders are empty.

| Placeholder | Value |
| --- | --- |
| `{title}` | title of the post or page |
| `{author}` | author name from `src/utils/social-image/site-info.ts` |
| `{site-title}` | site title from `src/data/setup.json` |
| `{tagline}` | `siteDescription` from `src/data/setup.json` |
| `{date}` | publication date in Thailand time, only for posts |
| `{byline}` | text from `src/utils/social-image/pages.ts`, only in `portrait.svg` |

## Element ids

These ids connect the drawing to the script. In Inkscape, you find them in the object properties. All other elements are free to add, change, or delete.

| Id | Function |
| --- | --- |
| `title` | Text element for the title. Any other text can have an id too, for example `byline`. |
| `title-box` | Rectangle that limits the text with the id `title`. Text without a box stays on one line. |
| `title-below` | Group that moves down when the title has more than one line. |
| `cover` | Image that is replaced with the cover of the post. The linked file is only a sample. |
| `portrait` | Image that is replaced with the portrait of the page. |
| `guides` | Layer for the boxes and other guides. It is not in the generated image. |

Only the width and height of a box count, not its position. The first line of the text starts where you put the text element. If the box has the attribute `data-align="middle"` (in the XML editor of Inkscape), the text is centred vertically in the box instead, and the group below it moves too; then the vertical position of the box counts, and the text and the box must not have a transform. Longer text goes to more lines of nearly equal length. If the lines are higher than the box, the font size decreases. The distance between lines is the `line-height` of the text.

`text-transform: uppercase` in the style of a text with a box changes the title to capital letters. You can move and scale a text that has a box, but you cannot rotate it.

## Fonts and images

The script uses only the font files in `src/templates/social-images/fonts/`, not the fonts of the system. Panton Regular, Extra Bold, and Heavy are copies of the site fonts in `public/assets/webfonts/`. Anuphan Bold supplies the Thai characters that Panton does not have; it is made from the Thai file of `@fontsource-variable/anuphan`. To use a different font, add its `.ttf` or `.otf` file and its licence there. The script stops with an error when the first `font-family` of a text is not in the folder.

Other linked images, such as a logo, are embedded when the image is generated. A change in a linked file does not make the images outdated, so run `npm run build:ogimages -- --force` afterwards.
