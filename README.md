# Kim’s Wacky Packages sticker album

Kim started collecting when she was four. Flip through her **324 cards** in binder order, turn over a puzzle piece to find its checklist, and see the whole Boozo picture even with two pieces missing.

**[Explore Kim’s binder](https://griffinbeels.github.io/wacky_packs/#album)** · [Start your own](https://griffinbeels.github.io/wacky_packs/) · [Use your photos](#make-your-own-album) · [Agent guide](AGENTS.md)

## Watch the tour

https://github.com/user-attachments/assets/bbc5cfff-58dc-4d6a-8141-c053ef628258

[Download the tour as an MP4 (9.2 MB)](https://github.com/griffinbeels/wacky_packs/raw/refs/heads/main/docs/wacky-packages-tour.mp4)

<details>
<summary>Read the 69-second tour</summary>

| Time | What happens |
| --- | --- |
| 0:00 | Flip through the album in the order Kim kept her cards. |
| 0:07 | Open Choke Wagon, a rare early printing from 1973. Drag to change the light and zoom in on the dog. Five sales put the median price at $70. |
| 0:19 | Check the sticker lists. Kim has all 33 designs in Original Series 2. Sort by year or price. Search for **Kool Aid** to see two versions of Kook-Aid. |
| 0:29 | Add a copy with **+**. The count rises to 325 and the estimate goes up by $3.25. Tap **−** to undo it. |
| 0:34 | Put Wormy Packages together. Flip a piece to see its checklist. Boozo is missing two pieces. **Show full puzzle** reveals the picture and keeps the count at seven. |
| 0:46 | Compare estimates for 317 cards by series and by puzzle. Seven cards still need prices. Big Baddy’s nine cards add up to $9.95. The estimate for the full set is $14.97. |
| 0:55 | Save a backup. Share a view-only link and open it on a phone. |
| 1:03 | Start a fresh binder. Tap **+** in the Catalogue to add your first card. The browser saves the count on that device. |

</details>

## Make your own album

**Just keeping count?** [Open the album](https://griffinbeels.github.io/wacky_packs/), enter a name and tap **+** in **Catalogue**. Your changes stay in that browser. Use the person button to download a backup before you switch devices.

**Have photos of your own binder?** Make a separate project. You can open it offline or share it as a website. You need Node.js 22.12 or newer to create the files. No account, database or API key is needed to use the album.

### Give this to a coding agent

Replace **Alex Lee** with a display name. Start with one page. Read the [privacy checklist](SECURITY.md) and check your agent’s settings before giving it the originals.

```text
Help me build a Wacky Packages binder for Alex Lee.
Start at https://github.com/griffinbeels/wacky_packs
Read AGENTS.md and run node tools/doctor.mjs --json.
If this is the sample, create a separate album and work there.
If this is my existing album, keep its IDs.
Follow docs/new-album.md. Keep photos in originals/ in page order.
Show me the first page and flag uncertain matches.
Count each physical card once, even if both sides appear.
Keep originals, backups and notes private. Build and test locally.
Wait for my approval before publishing.
```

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

For edits, run `npm ci` and `npm run check:core`. Use `npm run check` for the full checks with Chrome or Chromium. The [contributor guide](CONTRIBUTING.md) maps [where to edit](CONTRIBUTING.md#where-to-edit), how to test and how to publish.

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

## License and credits

The [MIT license](LICENSE) covers **original software code only**. It excludes card photos, scans, artwork, names, trademarks, collection records, prices, written content and the video. Fonts and third-party software keep their own licenses. See the [scope notice](site/LICENSE.txt) and [artwork credits](docs/artwork.md).

Topps made Wacky Packages. This is an independent fan album.
