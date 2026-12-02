---
applyTo: "src/utils/dates.ts,src/pages/**,src/scripts/**,src/content.config.ts,src/components/features/**"
description: Thailand-time calendar model for all code that handles post dates
---

# Post date and time model

All post calendar logic MUST use Thailand time (`Asia/Bangkok`, UTC+07:00, no daylight saving time). This includes permalink year and month calculation, archive year and month grouping, displayed publication and update dates, Pagefind year metadata, and content-folder migration checks. Do not use the build machine time zone or raw UTC getters for post calendar decisions.

`src/utils/dates.ts` is the source of truth for post date handling:

* use `getPostDateParts(date)` for post calendar `year`, `month`, and `day`;
* use `formatDate(date)` for visible German dates;
* use `formatPostTimestamp(date)` when serialising post frontmatter timestamps.

Legacy timestamps with other offsets MUST be interpreted through these Bangkok helpers. The frontmatter timestamp format is in `posts.instructions.md`.
