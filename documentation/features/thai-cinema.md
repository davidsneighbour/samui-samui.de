# Thai cinema

The [Thai cinema channel](https://samui-samui.de/info/thai-kino/) opens the first film in `src/data/thailand/thai-cinema.ts`. This file controls programme order. Each entry has a stable slug, title, Thai title, year, YouTube video ID and a German editorial note. Each film also has its own URL under `/info/thai-kino/`; keep slugs stable if you change the film order or rewrite a note.

## Add a film

1. Prefer a complete upload from a rights holder or an institution such as the Thai Film Archive. Check picture, audio, usable subtitles and embedded playback inside the site's page in the intended viewing regions. The original upload remains linked if embedded playback is unavailable.
2. Set `captions: "en"` or `captions: "th"` only after confirming that language in the chosen upload. Mark silent films with `audio: "silent"`. Leave it unset when unverified.
3. Optionally add `chapters: [{ seconds: 754, label: 'Szenentitel' }]` to link to a particular moment. Check timestamps against the exact upload. The example corresponds to 12:34.

The TV uses the existing click-to-load YouTube component. The iframe's controls provide fullscreen, captions and ordinary scrubbing. The time field also accepts whole seconds, `M:SS` or `H:MM:SS`. Jumping to an editorial chapter or typed time opens the embedded player at the requested offset and can reset in-player preferences. YouTube can land on a nearby keyframe. Chapter links open YouTube directly when JavaScript is disabled or the visitor opens them in a new tab.

## Research leads

* [Santi-Vina (1954)](https://fapot.or.th/main/news/1065) is a restored feature with a known English-subtitled screening version. The old full-film upload returned an unauthorised response from YouTube oEmbed during research.
* [La Cinémathèque française](https://www.cinematheque.fr/henri/film/148527-prai-takian-anonyme-1940/) documents *Prai Takian* (1940) as a silent short that would have played before a feature.
* The [Internet Archive copy of Country Hotel](https://archive.org/details/youtube-DhmDwTffuQY) duplicates the [official YouTube video](https://www.youtube.com/watch?v=DhmDwTffuQY), which did not start inside the embedded player during testing. The catalogue currently uses official YouTube embeds. Before adding an Archive-only title, record the source and permission to embed the exact version. Before uploading a copy, verify a licence or permission that covers redistribution on YouTube, including any soundtrack and subtitles, or verify the public-domain status of the version in the relevant territories.
