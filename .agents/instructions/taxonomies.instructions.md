---
applyTo: "src/content/posts/**,src/content/personen/**,src/content/orte/**,src/content/ereignisse/**,src/content/themen/**"
description: Rules for the four archive taxonomies and their entity collections
---

# Taxonomies

The blog uses four separate German-named taxonomies, all surfaced under `/archiv/` (see [Blog archive](../../documentation/features/archiv.md)):

* `personen`: concrete people.
* `orte`: concrete geographic places.
* `ereignisse`: concrete named events.
* `themen`: general topics and editorial keywords.

Every value in `personen`, `orte`, and `ereignisse` MUST have a physical entry in the matching content collection. `themen` is the only open taxonomy. Topics MAY be used without their own collection entry.

Use only canonical IDs in posts:

```yaml
personen:
  - thaksin-shinawatra
orte:
  - bangkok
ereignisse:
  - militaerputsch-2006
themen:
  - politik
```

* People, places, and events MUST NOT also be added as topics.
* New entities MAY start as minimal `_index.md` files. Do not invent descriptions, life dates, coordinates, or other facts.
* Do not create event entries for every passing prose mention, do not infer places from prose without being asked, and do not use display names as references.
* Use the public copy `Themen`, never `Tags`.
* After taxonomy-related content changes, run `npm run validate:taxonomies`.

The full rules are in [taxonomies](../../documentation/content/taxonomies.md).
