# Kim’s Wacky Packages sticker album

[Open the album](https://griffinbeels.github.io/wacky_packs/) · [See Kim’s binder](https://griffinbeels.github.io/wacky_packs/#album) · [Make your own](#make-your-own-album) · [Agent guide](AGENTS.md)

<a href="https://griffinbeels.github.io/wacky_packs/#album"><img src="site/photos/t/6148-1.webp" width="88" alt="Choke Wagon"> <img src="site/photos/t/6148-2.webp" width="88" alt="Kook-Aid"> <img src="site/photos/t/6148-3.webp" width="88" alt="Dopey Whip"></a>

Kim started collecting when she was four. These 41 photographs keep her binder in page order, right down to the last loose cards. Turn a page, inspect a sticker and see which pieces form a picture.

| I want to… | Start here |
| --- | --- |
| Keep my own counts on a phone | [Open the album](https://griffinbeels.github.io/wacky_packs/), enter a name and tap **+** in Catalogue. |
| Make a website with my own photos | [Create a separate album](docs/new-album.md). It starts with zero cards. |
| Ask a coding agent to help | Copy the [agent request](#give-this-to-a-coding-agent) below. |
| Work on the app | Read [the contributor guide](CONTRIBUTING.md) and [privacy checklist](SECURITY.md). |

## Make your own album

You need Node.js 22.12 or newer to create the files. Anyone can open the finished album in a browser. There is no account, database or API key to set up.

### Give this to a coding agent

Replace **Alex Lee** with a display name. Give the agent access to the photos you want it to use. Check [how to keep them private](SECURITY.md) first.

> Help me build a Wacky Packages binder for “Alex Lee” using https://github.com/griffinbeels/wacky_packs. Read AGENTS.md and run `node tools/doctor.mjs --json`. If this is the sample, create a separate album beside it and work in the new folder. If you already have my project, keep its IDs. Put my photos in originals/ in page order. Follow docs/new-album.md. Show me the first page and any uncertain matches. Count each physical card once. Keep my originals and notes private. Build and test locally. Wait for my approval before publishing.

### Make the project yourself

[Download the source ZIP](https://github.com/griffinbeels/wacky_packs/archive/refs/heads/main.zip) and extract it, or clone this repository. From the extracted project folder, replace **Alex Lee** with the name you want on the album. Let the command create `family-album` for you.

```sh
node tools/new-album.mjs ../family-album "Alex Lee"
cd ../family-album
node tools/doctor.mjs
```

Open `site/index.html` in that new folder. The project keeps the checklists, puzzle references and price history. It leaves out Kim’s card photos and counts. Put your own photos in `originals/`. Keep backups and notes in `private/`.

[Follow the full photo guide](docs/photos.md) or [publish your project](CONTRIBUTING.md#publishing). The greeting and the starting collection are visible to everyone with the files. See [what is public](SECURITY.md) before sharing.

## Run the example

Open `site/index.html` offline with the rest of `site/` beside it, or run `npm start` in the source folder and open the local address. Neither needs a package install. The static HTML, CSS and JavaScript load larger images and sale records on demand.

For edits, run `npm ci` and `npm run check:core`. Use `npm run check` for the full checks with Chrome or Chromium. See [where to edit](CONTRIBUTING.md#where-to-edit).

## Using the binder

* Swipe through pages. Tap a card to zoom, rotate, move the light or flip to a verified back. On supported phones, tap the phone symbol for tilt. Drag works without a motion sensor.
* Search by title, product or year. Sort by year or price. Tap the number between **−** and **+** to enter a count. Open **Sticker checklists** to see your progress.
* In **Puzzles**, choose **Show full puzzle** for a [picture of the finished puzzle](docs/puzzle-art.md). You can zoom in and go back without changing your cards.
* In **Value**, compare selling pieces and whole sets. **By series** breaks down the total. Open a card to see its sale dates and prices.
* **Share** makes a view-only link with a name and counts. Owner links follow the published collection. Send a new link after changing your own counts. Use the person button to download a backup before switching phones or clearing your browser. Changes stay in that browser.

## Inside Kim’s collection

The photos show **324 physical cards**. The album matches 44 front and back pairs across 368 visible pockets. It counts 212 stickers and 112 puzzle pieces or checklists. That includes 57 extra copies under the same entries. The [sticker guide](docs/reference.md) covers all 396 sticker designs in the 12 issues represented here. All 33 designs from Original Series 2 appear in the photos.

Four pictures fit together. **Wormy Packages** even has two different checklists in the same picture. **Boozo** lacks the top-right and middle-right pieces. Two pieces in that group belong to **Hookey**. A year gives the first known release of the issue. Some copies need a clearer view of the back.

<details>
<summary>See the puzzle prices, estimate and seven cards that need more evidence</summary>

| Complete picture | Nine individual cards | Sold as one set |
| --- | ---: | ---: |
| Wormy Packages | $17.55 | $15.00 |
| Big Baddy | $9.95 | $14.97 |
| Mold Rush | $18.45 | $14.99 |
| Hookey | $18.55 | $12.50 |

The **December 29, 2026** review prices 317 of the 324 cards in US dollars. Matching sales support $468.75 for 239 cards. Related sales suggest $100.30 for 78 more. The sum is **$569.05**. Using complete puzzles in place of 36 single cards changes it to **$562.01**. Extra copies stay separate. One dealer accounts for most records. Some sales are several years old. A buyer’s offer for the whole collection could differ substantially. [Market records and limits](docs/market.md) explain the evidence.

Seven cards stay outside the estimate. Pocket numbers run from left to right, starting at the top.

| Page and pocket | What would help |
| --- | --- |
| 2 · 1, 2, 8 | Check the paper and copyright on Minute Lice, 6-Up and Pure Hex without peeling them. |
| 14 · 6 and 21 · 3, 5 | Check the backs of two blue pieces and a possible second Big Baddy corner. |
| 39 · 4 | Look for a separate sale of loose Easy Burn B3. The comparison was sealed. |

</details>

## Credits

This is an independent fan album. Topps made Wacky Packages. See [artwork and credits](docs/artwork.md) for the logo, lettering and original worm.
