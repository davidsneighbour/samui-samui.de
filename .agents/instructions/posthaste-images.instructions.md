---
applyTo: ".posthaste.toml,.posthaste/**"
description: Which generated image to use for a social media post about this site
---

# Images for Posthaste posts

Read this before you choose the image for a social media post about a page of this site, for example with the `posthaste` or `prepare-link` skill. The site already has an image for every network. Do not take a screenshot, and do not crop or pad an image, when the image in this table exists.

| Post about | Networks | Image |
| --- | --- | --- |
| Blog post | Instagram | the `og:image` address with `_insta` before `.jpg` (1080 × 1350, 4:5) |
| Blog post | all other networks that take images | the `og:image` (1200 × 630) |
| Any other page | all networks that take images, including Instagram | the `og:image` (1200 × 630) |

* The Instagram image is not in the meta tags. Make its address from the `og:image`, and only for addresses below `/images/social/posts/`.
* The local copy of each file is the same path below `public/`. If it is missing or outdated, run `npm run build:ogimages`.
* For a run that includes Instagram, supply the public address through `--instagram-image-url` and the local file through `--image-for instagram=<file>`. Both must have the same bytes.
* Before the review, make sure that each public address returns status `200` and `image/jpeg`. A `404` means that the image is not deployed: tell the user, and do not use a different image without asking.
* Show the Instagram image separately in the review. It is a different crop, so make sure that the alternative text fits both images.

[Social images](../../documentation/features/social-images.md) describes how the images are generated.
