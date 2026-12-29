# How to catalogue a card

All source records live in [collection](../collection/). Use UTF-8 JSON. Keep the fields that the evidence supports and explain any uncertainty. The [glossary](glossary.md) explains the terms.

## Save the right identifiers

* A **photo ID** names a visible side. It combines a numeric page ID and the original pocket number. For example, `7001-2` is the second pocket on sheet `7001`. Read across each row from the top left. [The photo guide](photos.md) covers `frames.json` and the crops. Page IDs should increase in binder order. Never change them to make a list look tidy.
* A **design ID** identifies a sticker in one issue or a particular puzzle position. Use lowercase letters, digits and hyphens. Keep it stable when you add photos, prices or another copy. Saved quantities, backups and view links use it.
* One physical copy can have two photo IDs. Link the reverse only when you can confirm the match. The order often reverses across a sheet. If different series show through one pocket, check for two cards. Every visible photo ID must be used exactly once.

## Configure the album and series

`album.json` has `schema: 1`, a unique `id`, the collector’s `owner` name, `aliases`, a yes or no `question` and a `dedication`. Use `cover` for up to three photo IDs and `extras` for page IDs of loose cards. Use strings for IDs. A name containing an alias opens the question. An alias cannot protect private information. `repo` and `auctionNotes` are optional. The project generator assigns a fresh album ID. Once anyone has saved counts or shared a link, keep both `id` and `owner` unchanged. Add alternate spellings to `aliases`. Changing the owner can make existing owner backups and links unreadable.

In `series.json` give each issue a distinct key, `name`, earliest supported `year`, display date in `released`, `history`, a brief `rarity` explanation and `sources` as a list of public links. The original US series use `os1` through `os10` here. A release window is often the best available date. Avoid claiming an exact factory date. Check any new issue’s numbering and expected size in `tools/reference/check.mjs`.

## Identify sticker fronts

`wants.json` lists sticker designs with no photo. Its keys are design IDs. Move a known record into `stickers.json` under the first photo ID. Copy its old design key into `id` and remove it from `wants.json`. An older photo record without `id` uses its first photo ID as the design ID. Keep that ID if replacing the picture.

| Field | What to enter |
| --- | --- |
| `name`, `series`, `product` | Title as printed, issue key and the product it parodies. |
| `number` | A printed number as a string. Use `null` for an unnumbered sticker. Never substitute the row on a checklist. |
| `note`, `rarity`, `variant` | What stands out on the card, evidence for scarcity and a cut, back or printing if known. |
| `confidence` | `confirmed`, `likely` or `uncertain`. Say what a better picture could resolve. |
| `sources` | Public links to the actual reference, issue, rarity or artist evidence. |
| `rotate` | Clockwise degrees to make the art upright in the viewer. Use 0, 90, 180 or 270. |
| `back`, `backRotate` | A confirmed second photo ID of that same card and its rotation, if available. |
| `extraCopies` | An array of other copies of that same design. Each needs `photo` and may have `rotate`, `back`, `backRotate`, `note` or `variant`. |

For example, if the first photograph is `7001-2`, the following fields connect its back and a second copy. Add these to the existing title record.

```json
{
  "id": "os4-choke-wagon",
  "back": "7002-2",
  "extraCopies": [{"photo": "7003-1", "back": "7004-3", "backRotate": 180}]
}
```

Keep different issues separate even when the same name or painting appears twice. Set the quantity from the identifiable copies. Extra paper edges or a checkmark do not identify another card.

## Match puzzle art

In `puzzles.json` each puzzle key names a board. Use `name`, `series`, `product`, `story` and `url` for the reference. Set `wide: true` for a horizontal picture. Add a `note` when the photos reveal a printing change.

* Number `pieces` from 1 to 9 across the upright artwork. A position holds an array of copies. For example, `"3": [{"photo":"7005-3","back":"7006-1"},{"photo":"7007-4"}]` shows two top-right pieces. The first has a checklist photo. The position can differ from the pocket.
* Put the best identified copy first. A copy can also carry `variant`, `marked`, `note`, `uncertain`, `rotate` and `backRotate`. A horizontal board defaults to a 90° picture rotation. A paired checklist defaults to 270°. Override these for the actual photo. The vintage layout flags the right column of upright sheets and the bottom row of horizontal sheets as printed less often. Review the printing layout before adding any new series.
* If the checklist identifies the picture but hides its position, add the copy to the board’s `unplaced` array. The checklist counts as a card. It cannot complete a position.
* If even the series is unclear, add the record under its photo ID in `unplaced.json` with a `name` and `note`. Leave its price unknown.
* `album.json` also has `stickersWithPuzzles` for pictures on the backs of numbered stickers. Each issue has a `source`, color-to-title `names` and a `boards` array of nine printed numbers per color. A sticker counts once, even when it completes a picture.

## Full puzzle previews

A [finished picture](puzzle-art.md) can help a collector see what is missing. The album only loads it when someone chooses **Show full puzzle**. It has no quantity or price.

Keep the original JPEG in `site/art/puzzles/` and credit its source in `previews.json`. Use the puzzle key for a vintage board. For a numbered sticker puzzle, join the series key and lowercase color with a hyphen. For example, `ans2-green` refers to the green puzzle from All-New Series 2.

Each entry needs a `file` of `art/puzzles/<key>.jpg` and the original HTTPS page as `source`. Use an upright image you have permission to share. To omit a preview, leave out that entry. Check the folder before publishing. Only the files in the preview list get copied to a new album.

## Prices and checks

Use [the price guide](updating-prices.md) to update `market.json`. A photo-specific price takes priority over the design price. A numbered regular sticker can fall back to a series estimate. A bonus cannot. A puzzle copy can have its own price. The first copy can use the position price, and extra copies can use a general estimate for that puzzle. Use an explicit `usd: null` with the reason to block a fallback. A complete picture substitutes for nine pieces only in the grouped estimate.

Run `npm run check`. It verifies the source records, photo dimensions, metadata, matching of photos and positions, totals and browser flows. Inspect the resulting website too. A successful build cannot identify a misread copyright or decide which back belongs to which front. The compiled scripts in `site/` are outputs. Edit the source and rebuild.
