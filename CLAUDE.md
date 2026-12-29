# Wacky Packages project guide

This is a static album for a collector and their guests. A collector can turn a binder page, read the story behind one card, compare sales, finish a puzzle and keep a count on a phone. A visitor can look at a shared collection or start their own. Use [the glossary](docs/glossary.md) for the data terms.

## Start here

- For a different collector, follow [Start a family album](docs/new-album.md). Work in the newly created folder. The example site and source history may contain someone else’s collection.
- To add pictures, read [the photo guide](docs/photos.md) and [the collection format](docs/data.md). Keep originals in `originals/` or outside this repository. Keep proofs, downloads and records of personal decisions in `private/`. Both folders are ignored by Git.
- To update a card, compare the actual print, copyright line and back with opened sources. Store those links with the record. Spell out what is unknown. Only mark the quantity from identifiable copies. Never create a second card from a reverse photo, an edge in a stack or a pencil check.
- Review sales for the right edition, unit and condition. A sale for a set, a listing price and a sale for one sticker answer different questions. Keep missing prices null. Distinguish the seller’s grade from the condition of the pictured card.

## Run and check

Use Node 22.12 or later. `npm ci` installs the build and browser tools. Only the importer needs `npm ci --prefix tools/photos`. A visitor needs just the files in `site/`.

| Action | Command |
|---|---|
| Open a preview under HTTP | `npm start`, then open the address it prints |
| Rebuild the browser files | `npm run build` |
| Check a price edit | `node tools/market/check.mjs` |
| Check a series or title edit | `node tools/reference/check.mjs --complete` |
| Check the import geometry | `node --test tools/photos/geometry.test.mjs` |
| Test quantities, saved data and valuation | `npm test` |
| Test in a temporary Chrome profile | `npm run smoke` |
| Verify a release | `npm run check` |

Set `CHROME_PATH` if Chrome is installed elsewhere. `ALBUM_SCREENSHOTS=private/screens npm run smoke` saves the screens for review. `ALBUM_URL=https://your-host.example/album/ npm run smoke` exercises a published copy. Use a trailing slash. The checks only change browser storage in the temporary test profile.

## Find the change

| Area | Source |
|---|---|
| Name, cover, dedication, puzzle sources | `collection/album.json` |
| Photos, designs and market data | `collection/*.json` and `tools/catalogue.mjs` |
| Counts, puzzle grouping, sorting and totals | `src/model.js` |
| Local profiles, backups and view links | `src/profile.js` |
| Entry, navigation, quantities | `src/app.js` and `src/welcome.js` |
| Binder pages and searchable list | `src/album.js` and `src/layout.js` |
| Page turns | `src/turn.js` and `site/css/turn.css` |
| Full puzzle previews | `collection/previews.json`, [picture sources](docs/puzzle-art.md) and `src/dialogs.js` |
| Puzzle and value views | `src/collection.js` |
| Card details and sale links | `src/card.js` and `src/evidence.js` |
| Dialogs, light, gestures and settings | `src/dialogs.js`, `src/tilt.js`, `src/interactions.js` and `src/settings.js` |
| Controls and appearance | `src/ui.js`, `site/index.html` and `site/css/` |
| Import and publishing | `tools/photos/`, `tools/new-album.mjs` and `tools/publish.mjs` |

Regenerate `site/binder.js`, `site/catalogue.js` and `site/evidence.js`. Keep these three files in sync with the sources so an extracted site opens without a server. Rebuilding never reads the original photos.

## Keep the album usable

Use relative paths. Test from a project subfolder. The phone should fetch only the thumbnails in view and fetch a large picture on demand. Preserve the Chrome 65 JavaScript target. Provide fallbacks for newer browser APIs and CSS. Honor reduced motion. Check press states, keyboard and phone Back, light by touch, the 320-pixel layout and 200% text. Give frequent actions at least 44 CSS pixels of room.

Keep the surprise intact. Show just the name prompt and action, then the personal question and two answers for a matching name. The question only selects a starting album. Everything shipped is public. A link contains a display name and counts, never a password. Maintain the old backup and link readers when changing formats. Do not add accounts, analytics or a server unless the owner asks.

On a desktop, check all four main views at 1280 × 720 and 1468 × 800. A page of results should fit without scrolling. Preserve vertical scrolling on phones and for larger text. Verify that both faces turn around the rings and that the correct cards open after the sheet lands. Opening a full puzzle picture must leave the saved pieces and prices untouched.

## Release

Inspect the source, generated files and images, then run `npm run check`. Make a clean local commit. Only publish with the owner’s approval. To use GitHub Pages, point `origin` to that owner’s repository, publish the site to `gh-pages` and select its root in Pages settings. `node tools/publish.mjs --dry-run` checks a release locally. `npm run deploy` pushes the current main branch and its `site/` files using Git. It refuses divergent branches. If a website already exists, verify the destination first. Check the live link and images after GitHub finishes building.
