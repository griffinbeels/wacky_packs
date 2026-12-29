# Kim’s Wacky Packages sticker album

[Open the album](https://griffinbeels.github.io/wacky_packs/) · [See Kim’s binder](https://griffinbeels.github.io/wacky_packs/#album) · [Make a separate album](docs/new-album.md)

Kim started collecting when she was four. These 41 photographs keep her binder in page order, right down to the last loose cards. Turn a page, look at the print up close and see which pieces form a picture.

## Open a binder

* [Open the album](https://griffinbeels.github.io/wacky_packs/) to start. The site remembers your name on this device.
* **Friends** can use the view link above. To fill your own binder, search the catalogue and tap **+**. Tap the number between the buttons to enter a count.
* **Share** makes a view-only link with the name and counts. Send a new link after making changes. The person button lets you save a backup, open a backup or switch collectors. Download a backup before you clear the browser or move to another phone.

There are no accounts or server database. The name question chooses a starting collection. Anyone can see the published photos and starting counts. Edits stay in the browser that made them. A shared link cannot edit the sender’s copy.

## What’s in the pictures?

The photos show **324 physical cards**. The album matches 44 front and back pairs across 368 visible pockets. It counts 212 stickers and 112 puzzle pieces or checklists. That includes 57 extra copies under the same entries. The [sticker guide](docs/reference.md) covers all 396 sticker designs in the 12 issues represented here. All 33 designs from Original Series 2 appear in the photos.

* In **Binder**, swipe or use the arrows to turn a page. Tap a card to zoom, rotate, move the light or flip to a verified back. On supported phones, tap the phone symbol to turn on tilt. Drag works without a motion sensor.
* In **Catalogue**, search by title, product or year. Each desktop page has as many whole rows as the window can fit. Open **Sticker checklists** to see your progress. Sort by year or price, see missing titles and look up the sources behind an edition or rarity. A year gives the first known release of the issue. Some copies need a clearer view of the back.
* In **Puzzles**, choose **Show full puzzle** for a [picture of the finished puzzle](docs/puzzle-art.md). You can zoom in and go back without changing your cards. Tap a puzzle to see each position, the story and the prices. Four pictures fit together. **Wormy Packages** even has two different checklists in the same picture. **Boozo** lacks the top-right and middle-right pieces. Two pieces in that group belong to **Hookey**.
* In **Value**, choose **Puzzle prices** to compare selling the pieces and whole sets. **By series** breaks down the total. Open an individual card to check its sale dates and prices.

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

## Run or update the site

Open `site/index.html` from a downloaded copy for offline use. Keep the rest of `site/` alongside it. External references and sharing need a connection. For an HTTP preview or to edit, use Node 22.12 or later and Chrome.

```sh
npm ci
npm start
```

Open the local address printed by the server. Follow the [agent guide](AGENTS.md), [photo guide](docs/photos.md), [collection format](docs/data.md) and [price update instructions](docs/market.md#updating-prices). The website uses static HTML, CSS and JavaScript. It loads larger images and sale records on demand. It has no runtime service or API key.

For someone else’s collection, start in an empty, separate folder. Give your agent [the starter guide](docs/new-album.md) and your own pictures.

```sh
npm run new-album -- ../family-album "Alex"
```

For a release, run `npm run check`. Review and commit the sources, card crops and generated site together. From a clean `main` with `origin` pointing to your repository, run `node tools/publish.mjs --dry-run` to preview the Git trees. `npm run deploy` checks again and pushes the source to `main` and just the website to `gh-pages`. Git must include `git subtree`. Select the root of `gh-pages` in [GitHub Pages settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Verify the public address with `ALBUM_URL=https://your-host.example/album/ npm run smoke`.

This is an independent fan album. Topps made Wacky Packages. See [artwork and credits](docs/artwork.md) for the logo, lettering and original worm.
