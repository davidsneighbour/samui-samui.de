---
applyTo: "src/components/content/embeds/**"
description: Click-to-connect privacy contract for YouTube and Vimeo embeds
---

# Video embeds

The YouTube and Vimeo embeds are click-to-connect. Before the visitor clicks, they MUST NOT contact YouTube, Google, or Vimeo in any way:

* no live thumbnail or oEmbed request;
* no `<link rel="preconnect">`, `dns-prefetch`, or `prefetch` hints (not on hover, focus, scroll, or page load);
* no loading of the player when it scrolls into view.

Posters come only from the local thumbnail cache ([video thumbnail cache](../../documentation/content/video-thumbnail-cache.md)). A video without a cached poster shows the neutral placeholder. Upstream lite-youtube-embed and lite-vimeo do these things as speed optimisations; do not port them back. The privacy policy relies on this behaviour ([#1789](https://github.com/davidsneighbour/samui-samui.de/issues/1789)).
