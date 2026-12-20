# Vesna content foundation

The durable home for the content plan and the first drafts. Nothing here is
published. The site is https://vesna-seven.vercel.app.

Voice: Victory Ebenezer. Considered, calm, first person, minimal, no hype.

## Files

| File | What it is | Status |
| --- | --- | --- |
| `plan.md` | The content plan: positioning, pillars, the 12-week journal calendar, ten buying-guide outlines, the product-page template, the linking map, KPIs, first actions, risks. | Regenerated from a summary (the original 7,200-word plan was lost). Needs Victory's review. |
| `journal-01.md` | Week 1, Curator's notes: "The Shortlist Is the Work". | Draft, 700 words. Needs voice sign-off. |
| `journal-02.md` | Week 2, Objects & use: "A Monitor Light, Judged by What It Replaces" (BenQ ScreenBar Halo 2). | Draft, 780 words. Needs voice sign-off and fact-checks. |
| `journal-03.md` | Week 3, Space & ritual: "A Slower First Ten Minutes" (Fellow Stagg EKG). | Draft, 660 words. Needs voice sign-off and fact-checks. |
| `guide-workspace.md` | Workspace buying guide: "Buy in Order, Not All at Once". | Draft, 1,370 words. Needs voice sign-off and per-product fact-checks. |

Word counts exclude YAML front matter.

## What changed in the drafts

- **Product links.** The drafts previously pointed every product mention at the
  generic `/picks` page because `/picks/<slug>` returned 404. The real product
  route is `/shop/<slug>`, so each product is now linked to its verified slug,
  and `/picks` stays only for category-level links:

  | Product | Link |
  | --- | --- |
  | BenQ ScreenBar Halo 2 | `/shop/benq-screenbar-halo-2` |
  | Logitech MX Keys S | `/shop/logitech-mx-keys-s` |
  | Logitech MX Master 4 | `/shop/logitech-mx-master-4` |
  | Anker Prime Charger (100W, 3 Ports) | `/shop/anker-prime-charger-100w` |
  | Sony WH-1000XM6 | `/shop/sony-wh-1000xm6` |
  | Fellow Stagg EKG Electric Kettle | `/shop/fellow-stagg-ekg-kettle` |
  | Hatch Restore 3 | `/shop/hatch-restore-3` |

  Each slug was checked against the live catalogue embedded in `/picks` on
  20 December 2026, and every `/shop/<slug>` route returned HTTP 200. Note that
  `lib/shop-data.ts` in this repo is a mock catalogue and does not contain these
  products; the live catalogue is read from Supabase.

- **Weeks 1-3.** The titles, slugs and target queries in `journal-01.md` to
  `journal-03.md` are carried into the regenerated calendar unchanged. They were
  rebuilt from the brief when the original plan was missing, and there was no
  original to diff against, so they may still differ from the approved plan.
  The calendar assigns them weeks 1-3 and aligns the `linked` and CTA fields
  with the plan.
- **Category placement.** Verified against the live catalogue: BenQ ScreenBar
  Halo 2 and Logitech MX Keys S are Workspace; Anker Prime Charger and Logitech
  MX Master 4 are Tech; Sony WH-1000XM6 is Audio; Fellow Stagg EKG is Home;
  Hatch Restore 3 is Lifestyle. The Workspace guide treats the Hatch as a
  wind-down object, not a desk item.
- **Kept on purpose.** Every `[VERIFY: ...]` marker and every "not for you if"
  line is still in the drafts.

## Needs Victory's sign-off

1. **Voice.** All four drafts. They are written to sound like him, not by him,
   especially the bolded **Not for you if** line, which is a format choice rather
   than something seen on the site.
2. **Plan.** Weeks 4-12 and nine of the ten buying guides are new outlines, not
   recovered from the original plan. Confirm topics, target queries, slugs and
   CTAs before drafting further.
3. **Structure.** `journal-03.md` places its "not for you if" paragraph before
   the last section. The other drafts end with it. Decide whether to move it.

## Needs fact-checking before publishing

Inline `[VERIFY: ...]` markers are in the drafts. In summary:

1. **BenQ mounting**: compatibility with monitor thickness, stand shape and
   clamp (guide and `journal-02`). Check BenQ's current product page.
2. **Logitech MX Keys S**: layout and OS compatibility.
3. **Logitech MX Master 4**: handedness and size options (the draft deliberately
   does not assert whether a left-handed version exists).
4. **Anker charger**: whether 100W meets the reader's laptop requirement.
5. **Sony WH-1000XM6**: the $378 sale price was shown on 8 October 2026 and may
   have changed.
6. **Hatch Restore 3**: which sounds or features require a subscription.
7. **All prices**: checked 8 October 2026, two months old. Re-check before
   publishing. The listed prices in the drafts are: BenQ $199; MX Keys S $129.99;
   MX Master 4 $119.99; Anker $69.99; Sony $459.99 (sale $378); Hatch $169.99;
   Stagg EKG $199.95 (sale $169.95).
8. **Arithmetic**: $249.98 for keyboard and mouse; $978.96 for five desk items;
   $896.97 with the Sony at sale price. Simple addition of the listed prices.
9. **Fellow Stagg EKG**: temperature range and spout claims against Fellow's
   current product page.

## Assumptions

- The original 7,200-word plan was not available in this environment, so
  `plan.md` was regenerated from the surviving summary. It is a reconstruction.
- Prices and product descriptions in the drafts come from the live site as of
  8 October 2026 and are paraphrased from Vesna's own copy.
- Internal links use relative site paths (`/shop/...`, `/picks`, `/journal/...`)
  so the drafts work wherever the site is deployed.
