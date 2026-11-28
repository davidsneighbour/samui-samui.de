# IUMAS header and domain research

Research date: 28 November 2026. This record supports [#1902](https://github.com/davidsneighbour/samui-samui.de/issues/1902). The owner subsequently requested that the findings be added to IUMAS. The public dataset now includes dated observations, recovered header images, and explicit uncertainty notes; the page adds domain context, screenshot previews, contemporary post links, and open leads.

## Evidence and date rules

**Verified** means the file, screenshot, Git object, or Internet Archive response was inspected directly. **Inference** identifies a conclusion supported by those observations. **Unverified / uncertain** marks an unresolved identity, date, or relationship.

Archive timestamps below are UTC capture times, not domain registration dates or launch dates. Post calendar dates follow the site's Thailand-time convention. A screenshot filename provides a date attribution, not proof that a design launched that day. Git dates establish repository changes, not deployment. A CDX index row establishes an archived response; its body must be checked before identifying it as Patrick's blog. The February 2007 sale page is an example of why that matters.

[The evidence manifest](../../data/editorial/iumas-research/manifest.json) records observations, source URLs, recovered-asset hashes, and open questions. Five CDX query extracts, filtered to January 2005 onwards, are saved beside it under `evidence/`. Raw archived HTML was inspected but is not duplicated in this repository.

## Domain lineage

| Domain or host | Verified observation | Interpretation and limit |
| --- | --- | --- |
| `fischergrube.de` | [4 February 2005 capture](https://web.archive.org/web/20050204200135id_/http://fischergrube.de:80/) shows `Fischergrube-Productions`, credits Patrick Kollitsch, and links separately to `schreibbloga.de`, `tapas.fischergrube.de`, and other projects. | By this observation it was a project hub. Do not depict it as a simple continuous redirect into the island blog. The surviving post `Plattenkauf` links to the Tapas subdomain as Schnute's page, not as this blog. |
| `schreibblogade.de` | [25 January 2005 capture](https://web.archive.org/web/20050125152344id_/http://schreibblogade.de:80/) still serves the earlier blog. Its entry `Fein säuberlich in Kisten verpackt`, dated 8 January 2005, directs readers to `http://die.schreibbloga.de`. | A directly documented move announcement. It does not prove that the new host first became available on 8 January. The two older domain spellings overlapped. |
| `die.schreibbloga.de` | [12 January 2005 capture](https://web.archive.org/web/20050112024632id_/http://die.schreibbloga.de:80/) shows `die schreibbloga.de - Inselpost`, the subtitle `Neuigkeiten vom Inselleben`, and Patrick Kollitsch's departure/arrival-period writing. | Verified island-blog host by this date. `die` is a subdomain, not another registered domain. The earlier root blog and the new island blog should be represented separately in the history. |
| `schreibblogade.de` | [10 February 2007 capture](https://web.archive.org/web/20070210115831id_/http://schreibblogade.de:80/) is a domain-for-sale page. | This capture is not the blog. It does not establish an expiry date, transfer date, or later owner. Do not extend the old blog's period merely because the domain has newer captures. |
| `samui-samui.de` | [11 October 2007 capture](https://web.archive.org/web/20071011001118id_/http://samui-samui.de:80/) is Patrick's live island blog. It uses `Samui Samui!` in its document title, `Samui Samui` in the visible heading, and feeds under `feeds.samui-samui.de`. The body still has the old `die-schreibbloga-de` ID. | Verified use of the Samui domain by October 2007, substantially earlier than ten years ago. The first checked successful root capture is not the exact launch or registration date. The surviving `Abonnement` post, dated 7 October 2007 in Thailand time, independently supports early-October use of the name and feed domain. |
| `samui-samui.de` | [12 February 2008 capture](https://web.archive.org/web/20080212065345id_/http://samui-samui.de/) shows `Samui? Samui!` as the visible heading. Initial Git commit `ac64504edaa999146302ede12ff0aac78d0231bf`, dated 19 March 2018, configures this title and the Samui base URL. | The question/exclamation form is verified by February 2008. The 2018 Git import is later confirmation, not the origin of the domain or title. |

**Scope:** findings start in January 2005, as requested by the owner. The retained evidence covers the January 2005 move announcement and island subdomain, the separate Fischergrube project hub, and the Samui domain by October 2007. These are not non-overlapping domain periods.

## Content evidence for the name change

* [Ideenlos](../../src/content/posts/2006/08/ideenlos/index.md), 29 August 2006: Patrick considers changing the name and domain because many blogs use similar Schreibblogade spellings. This is intent, not proof of a completed move.
* [Ehm, und was ich noch sagen wollte…](../../src/content/posts/2006/09/ehm-und-was-ich-noch-sagen-wollte/index.md), 21 September 2006: explains the spoken wordplay in `die schreiBBloga.de`. This is not evidence of a domain registration or launch date.
* [Abonnement](../../src/content/posts/2007/10/abonnement/index.md), 7 October 2007: names `Samui Samui!` and links its feed subdomain. The original Git-imported timestamp represents the same instant after Thailand-time conversion.
* [Wochenende](../../src/content/posts/2007/10/wochenende-4/index.md), 14 October 2007: includes `Samui? Samui!` among subjects to discuss. This is a name mention, not an explicit launch announcement.
* [Nu könnense wieder suchen!](../../src/content/posts/2007/10/nu-koennense-wieder-suchen/index.md), 15 October 2007: describes a new heading at the upper right interfering with search. It supports a contemporary masthead change, without identifying an image or exact release date.
* [Ich und meine Blog-Depression](../../src/content/posts/2015/04/ich-und-meine-blog-depression/index.md), 9 April 2015: still calls the blog `Die Schreibbloga.de`. The already-verified 2007/2008 Samui captures mean this wording cannot establish continued primary use of the old domain in 2015.

The current archive has several `samuisamui` topic assignments. Searches of current content and the initial Git import did not find surviving `menow` or `schreibblogade` taxonomy assignments that establish the transition. `Me now. Schnipp.` is a personal portrait/haircut post, not a domain-change announcement. Flickr URLs using the account name `schreibblogade` are account references, not evidence of domain use.

## Header images and screenshots

### Recovered seated statue photograph

**Verified:** the remembered header survives in [the high-resolution 22 October 2006 screenshot](../../public/wp-content/old-images/redesign/20061022-2.jpg) and [its smaller version](../../public/wp-content/old-images/redesign/20061022.jpg). It is a pale, softly edged crop of a seated Buddha's torso and crossed legs, with one hand on the knee and the other resting in the lap. `die schreiBBloga.de` and the Thai subtitle sit at the upper right. The date is attributed by the filenames and contemporary visible posts; the first deployment date is unknown.

Two original image files were recovered byte-for-byte from initial Git commit `ac64504edaa999146302ede12ff0aac78d0231bf`:

| Recovered file | Dimensions | Evidence and limit |
| --- | --- | --- |
| [buddha-header.jpg](../../data/editorial/iumas-research/assets/buddha-header.jpg) | 749 × 249 | Original path `static/wp-content/old-images/header.jpg`. Visually matches the plain Buddha header in the 2006 screenshot. No text is baked into this asset; the screenshot adds the title and subtitle. |
| [buddha-header-ripple.jpg](../../data/editorial/iumas-research/assets/buddha-header-ripple.jpg) | 771 × 256 | Original path `static/wp-content/old-images/header2.jpg`. Same motif with a visible circular ripple treatment around the abdomen. Patrick explicitly confirmed its use as the website header from first-hand memory on 28 November 2026. Exact use dates remain unknown. |

The photographer, temple/location, original photograph date, and first/last use are **unverified / uncertain**. Do not infer a specific temple from the statue alone. The files were removed during the 20 June 2019 cleanup in commit `551f54146f43c8101da73b7dab4c4b0d10ef606c`; removal is not evidence that either remained active until 2019.

The same screenshot provides a dated observation for the Thai subtitle already recorded with an unknown start in `iumas.json`. It supports use by the screenshot period, not changing `from` to that day automatically.

### October 2006 redesign evidence

The surviving [23 October GIF](../../public/wp-content/old-images/redesign/20061023-2.gif), [23 October reduced JPG](../../public/wp-content/old-images/redesign/20061023.jpg), and [25 October PNG](../../public/wp-content/old-images/redesign/20061025.png) show lighter orange/white redesign stages and the title/Thai subtitle. They belong to the Re(De)Signation work. They do not independently prove that the photographic masthead was permanently removed on those dates.

[Was ist denn nun schon wieder los?](../../src/content/posts/2006/10/was-ist-denn-nun-schon-wieder-los/index.md), 23 October 2006, explicitly says the changes can be viewed as screenshots in the right column. [Templatespielereien III: CSS-Geschraube](../../src/content/posts/2006/10/templatespielereien-iii-css-geschraube/index.md), 30 October 2006, says the header image will change regularly and discusses positioning the title/subtitle over it. The changing-image policy is verified; a complete rotation inventory is not.

[Ansätze](../../src/content/posts/2007/03/ansaetze/index.md), 31 March 2007, links a dedicated explanation page at `http://die.schreibbloga.de/header-bilder`. Its content was not recovered in this run: the exact successful-response CDX query returned an empty array, and broader prefix queries failed or timed out. Preserve it as the strongest unresolved lead for the images' original descriptions.

### Palm photograph

**Verified:** [palms-header.jpg](../../data/editorial/iumas-research/assets/palms-header.jpg), 1000 × 400, was recovered from `static/header.jpg` in the initial Git commit dated 19 March 2018. The initial header stylesheet explicitly uses `/header.jpg` as the background clipped into the title. This is a configured header, not merely an unused photograph in an asset folder.

The photograph shows a grove of palms. Its location, photographer, original capture date, and original deployment date remain unknown. Git commit `7ebd0fbb9423cd7dfe33477af2c20952fd59c006` replaced it on 7 June 2019, temporarily preserving the old bytes as `static/header22.jpg`; that spare file was removed on 19 June.

### Current elephant artwork

**Verified:** commit `7ebd0fbb9423cd7dfe33477af2c20952fd59c006`, titled `codestyle: new header image`, replaced `static/header.jpg` on 7 June 2019 and added `static/dali-elephants.jpg`. The new header bytes have the same SHA-256 as today's [header-201906.jpg](../../public/assets/header/header-201906.jpg). Commit `527956bc4fa52db8f6aaca39aea93f98eaf995fb` renamed the active file and updated the stylesheet reference on 19 June 2019.

This is stronger provenance than the current IUMAS entry's EXIF-only note. The inspected EXIF field is `DateTime`, with GIMP listed as software; it is not an independently verified date of original photography. The existing `from: 2019-06-07` agrees with the repository change, but a commit does not prove the exact production deployment time. Asset history and the much later island/wordmark treatment are separate dimensions.

### Assets that must not be mistaken for proven headers

The 8 April 2009 [Designstudie](../../src/content/posts/2009/04/designstudie/index.md) contains a hand-drawn island scene labelled as a design study. It supports the title's history, but is not evidence that the drawing became the deployed header.

Git retains six other assets deleted as unused on 18 July 2026 in `b3351c5f92f0b7bac6e6ad95fa693549351923da`: `boxing-boy.jpg`, `elephant.jpg`, `flower-power.jpg`, `metropolis.jpg`, `the-beach.jpg`, and `water-and-sand.jpg`. The accompanying `notes.txt` describes header configuration and palettes. Their existence does not prove live use. They were not restored as confirmed historical headers.

A visual pass over 21 wide surviving `old-images` assets found film stills, cartoons, Google doodles, software captures, and decorative panels. Aspect ratio alone does not make those files masthead images.

## Further title and subtitle observations

| Capture | Verified text and surface |
| --- | --- |
| 2005-01-12 | `die schreibbloga.de - Inselpost` and `Neuigkeiten vom Inselleben`, visible island-blog header. |
| 2006-10-22, filename attribution | `die schreiBBloga.de` and the existing Thai subtitle, visible over the Buddha crop. |
| 2007-10-11 | `Samui Samui!` in the document title; visible `h1` says `Samui Samui`. |
| 2008-02-12 | `Samui? Samui!`, visible `h1`. `Leben auf Koh Samui` appears in the document title; that alone is not proof of a visible subtitle. |
| [2011-05-12](https://web.archive.org/web/20110512222915id_/http://samui-samui.de/) | Visible masthead `Samui? Samui!` with `Geschichten von der Insel`. The document title uses the shorter `Samui?!`; do not confuse it with the visible brand. |
| [2014-02-09](https://web.archive.org/web/20140209150232id_/http://samui-samui.de/) | Visible masthead includes `Samui? Samui!` and `Über das Leben als Auswanderer auf Koh Samui, Thailand`. |

These observations are published with `dateKind: "observation"`. The timeline displays their evidence dates without calculating fictitious periods or treating them as current values. See [the data contract](iumas.md) for the distinction between observations and changes. Restored originals remain byte-for-byte in the research pack; public display copies live under `public/assets/header/history/`.

## Remaining uncertainty

The exact change from the two root Schreibblogade spellings is not established; both were serving related material in early 2005. The exact Samui domain launch remains unresolved, with strong evidence by early October 2007. The original header-explanation page, the Buddha photograph's provenance and use dates, and the complete rotating-header collection remain open. Use of the ripple variant is confirmed by Patrick's first-hand recollection and recorded as a memory source. The available repository contains migrated content and media rather than the original Textpattern database; database availability is documented in [Textpattern migration notes](../content/textpattern-tags.md).
