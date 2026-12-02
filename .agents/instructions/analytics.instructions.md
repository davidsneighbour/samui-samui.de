---
applyTo: "src/components/features/analytics/**,src/components/layout/footer/Footer.astro"
description: Placement of the Matomo analytics include
---

# Analytics

`Analytics.astro` (Matomo) is rendered from `Footer.astro`, intentionally last in the page, so it never delays anything the visitor is there for. Tracking on this site exists for technical reasons only, not marketing, so losing a track when a visitor leaves before the script loads is an accepted tradeoff for not blocking page rendering or interaction. Do not move the analytics include earlier in the document to "fix" this without discussing the tradeoff first. See [analytics](../../documentation/components/analytics.md).
