# Author block

Every single post page ends with a short "about the author" block, rendered by `src/layouts/BlogPost.astro` from `src/content/sitewide/authorfooter/index.mdx`. It holds the author portrait, a few sentences of biography, a link to `/ueber-mich/`, and a life bar.

## Life bar

`src/components/content/SamuiLifeBar.astro` draws a proportional bar from the author's birth (0%) to the build day (100%): days before Samui, the days still needed until the time on Samui is the larger part of life ("Samui-Mehrheit"), and days on Samui. The numbers come from `getLifeStats()` in `src/utils/life-stats.ts`, which uses the two fixed dates `AUTHOR_BIRTH_DATE` (5 July 1975) and `AUTHOR_SAMUI_MOVE_DATE` (8 January 2005). Do not derive these dates from other sources such as the year-only timeline data.

## Post day marker

On single post pages the bar also shows when the post was written:

* a viewfinder icon (Lucide `scan-square`) on the bar at the post's date;
* a caption below the labels, styled like the other captions of the bar and led by the same icon, for example "Dieser Beitrag entstand an Tag 7.612 auf Samui."

`getSamuiDayNumber(date)` counts Thailand calendar days (`Asia/Bangkok`, through `getPostDateParts()`), like every post date on the site. The arrival day, 8 January 2005, is Tag 1. Posts before it get 0 or less, and `formatSamuiDaySentence()` words them as "einen Tag vor der Ankunft auf Samui" or "7 Tage vor der Ankunft auf Samui". Only one post (7 January 2005) is in that range.

The post date reaches the MDX content as a prop: `BlogPost.astro` renders `<AuthorBio postDate={publishedOn} />`, and the MDX passes `postDay={props.postDate ? getSamuiDayNumber(props.postDate) : undefined}` to the life bar. Without a date, the bar shows no marker and no sentence.

The sentence has `data-pagefind-ignore`. The site indexes the whole page body, so without it every post would match searches for "Tag" or "Samui" through the author block.

The day number depends only on the post's date, so it builds deterministically. The rest of the life bar (total days, days on Samui) changes with the build day, as before.

## How long ago

The same sentence also says how long ago the post was written, for example "Dieser Beitrag entstand an Tag 686 auf Samui, also vor 20 Jahren und 4 Tagen." The wording is "heute", "gestern", "vor 15 Tagen", "vor einem Jahr", "vor einem Jahr und einem Tag", or "vor 3 Jahren und 12 Tagen". Years count from the post's date each year; a 29 February post has its anniversary on 28 February in other years.

This part is written in the browser, not at build time. A build-time value would be wrong the day after each deploy and would change every post page on every build. The HTML holds only the post's Thailand calendar date (`data-post-age`) and the sentence without its full stop (`data-post-clause`), next to the plain sentence. The script in `SamuiLifeBar.astro` compares that date with today's date in Thailand time (`getPostCalendarDate()`) and replaces the text with the clause, ", also", a `<time datetime>` element from `formatPostAge()`, and a full stop. It runs on load and on `astro:page-load`. Without JavaScript, or when the device clock lies before the post date, the plain sentence stays.

Visual details (marker size, colours, type sizes) are in DESIGN.md, "Author block life bar".
