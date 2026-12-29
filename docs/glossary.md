# Album glossary

| Term | Meaning and owner |
|---|---|
| Binder | The binder shows a collector’s cards. `src/album.js` preserves the original order for the photo collection. It lays out nine spots at a time for a new collector. |
| Catalogue | `src/model.js` searches all known designs, even when the collector has no copy. |
| Series | Topps released a group of titles together. `collection/series.json` records the earliest known release and the evidence for it. |
| Design | `tools/catalogue.mjs` gives an entry a stable ID for a particular title and issue, or for a particular position in a puzzle. A repeated title in another series has its own ID. |
| Copy | One physical card. `src/model.js` starts with one copy for each identified object and lets the collector adjust the total. |
| Photo ID | `tools/photos/frames.mjs` joins a picture number and a pocket number, such as `7001-2`. A copy can have two photo IDs. |
| Pocket | One of nine places on a sheet. `collection/frames.json` counts left to right from the upper left of the original picture. |
| Checklist | Topps printed the titles in a series on one side of a card. The other side often shows part of a picture. `collection/puzzles.json` links the two views. |
| Full puzzle preview | A picture of the finished puzzle from a collector archive. `collection/previews.json` links it to the puzzle. It never changes the number or price of owned cards. |
| Position | The place a piece fills in an upright puzzle. `src/model.js` counts across each row, starting at 1. A sideways page can give a different pocket number. |
| Short print | A position that appeared fewer times on a printing sheet. `tools/catalogue.mjs` flags these positions for vintage puzzles. See the [printing sheet guide](https://wackypackages.org/checklists/shortprints.html). |
| Matching sale | A seller recorded a sale of the selected design or puzzle. `collection/market.json` keeps the price, date, condition and public source. |
| Similar sale | `src/model.js` flags an estimate that relies on related cards. The details explain the comparison. |
| View link | `src/profile.js` creates a read-only version of a binder. It cannot change the collector’s saved counts. |
