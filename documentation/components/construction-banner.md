# Construction banner

`src/components/layout/header/ConstructionBanner.astro` renders the yellow "Diese Website befindet sich erneut im Umbau" bar above the masthead. Its off-palette look is deliberate (see the ConstructionBanner entry in DESIGN.md).

## Decide first, then show

The banner used to render open on every page and was then collapsed by a script when the visitor had closed it before. That made the page "blink": the bar appeared and then shrank away. After a client-router swap, the collapse even played as a 300ms animation.

Now an inline script directly before the banner markup decides the state before the browser renders the banner. It writes the state to `data-construction-banner` on `<html>`, and the CSS reads that attribute:

| State | Meaning | Rendering |
| --- | --- | --- |
| (none) | JavaScript is off | The banner shows, without animation. Its close button does nothing. |
| `dismissed` | The visitor closed the banner earlier | Not rendered (`display: none`). No space, no animation. |
| `pending` | Show the banner, first frame | The outer element keeps the banner's space; the yellow bar sits above it, clipped. |
| `shown` | Show the banner | The bar slides down into its space over 300ms with the entrance curve. |
| `closed` | The close button was used | The row collapses over 300ms, then the banner becomes `visibility: hidden`, so the close button leaves the focus order. |

The script sets `pending` and, two animation frames later, `shown`. The first frame renders the pending state, so the change starts the CSS transition. The bar slides with a `transform`, inside space that the page already holds, so the masthead and the content never move. That keeps the animation out of Cumulative Layout Shift. Reduced motion removes both transitions; the bar then appears in place.

Closing stores `construction-banner-dismissed` = `1` in `localStorage` (listed in the privacy policy). If storage is not available, the banner stays closed for the rest of the visit.

## Client-router swaps

A swap replaces all `<html>` attributes with those of the incoming page, which has no banner state. A one-time `astro:before-swap` listener copies the state to `event.newDocument` first: `pending` and `shown` become `shown`, and `closed` becomes `dismissed`. So the banner does not slide in again after a client-side navigation, and a closed banner stays away. The script has `data-astro-rerun` and is idempotent: after a swap it finds the copied state and does nothing. Click handling uses one delegated listener on `document`, so the close button on a swapped-in page works without a new listener.

This cannot be done with the View Transitions API alone. View transitions animate between two states of a navigation; they do not run on the first load of a document, and they do not decide whether something renders. The state decision before the first render is what removes the blink. The swap handling above keeps the banner stable during view transitions.

The bar slides in on every full page load (first visit, reload, and links from or to the few pages without the client router) until the visitor closes it.

## Tests

`src/test/construction-banner.spec.ts` records the state and the masthead position on every frame. It checks that the bar goes from `pending` to `shown` without moving the masthead, that a dismissed banner never renders, that a swap keeps the banner without a new slide, that a closed banner stays away after a swap, and that the banner shows without JavaScript. `src/test/javascript-features.spec.ts` checks closing and the stored dismissal.
