# Start a family album

You can try the catalogue without changing any files. Enter a new name in the browser and add cards with **+**. Your counts stay in that browser. Use the person button to download a backup.

For a website with your own photos and greeting, use a computer with Node.js 22.12 or newer. Run `node tools/doctor.mjs` from the project folder. **If it says portable and this is already your album, [go straight to the photos](#give-the-new-folder-to-your-agent).**

## Create a project for another collector

Use these commands from the sample or a starter made for someone else. Choose a new folder name and your own display name.

```sh
node tools/new-album.mjs ../family-album "Alex Lee"
cd ../family-album
node tools/doctor.mjs
```

The parent folder must exist. Let the command create `family-album` beside this project. Even an empty folder with that name will stop the command. Choose a different name if the folder already exists.

From the new folder, open `site/index.html` in a browser. Enter **Alex Lee** and choose **Yes** to see the new photo binder. Its first count is zero. The tool keeps the known sticker designs, series histories, puzzle layouts, [finished puzzle pictures](puzzle-art.md) and general sales. It leaves out the other family’s names, photos, copy notes, marks and counts. It gives each new album its own ID so saved counts stay separate.

## Give the new folder to your agent

Use an agent and photo tools you already have access to. Put pictures in `originals/` inside your new project. For a new Git clone, create `originals/` and `private/` if missing. Use neutral names in page order, such as `page1.jpg`. Keep private notes in `private/`. The importer accepts JPEG, PNG or WebP. Give your agent the new project and this request.

> Work in this existing album only. Read AGENTS.md and run `node tools/doctor.mjs --json`. Follow docs/photos.md and docs/data.md. My photos are in order in originals/. Keep the originals private. Show me the cropped cards, match both sides of each card and look for extra copies. Use the existing checklist and stable design IDs. Check the release, rarity and sales for each card against the sources. Mark anything you cannot tell. Include only the cards the photos show. Build the website and test it on a small screen. Show me which cards still need a clearer picture. Keep the result local until I ask you to publish it.

## Add the first picture

1. In the new folder, install the build tools. Run `npm ci` and `npm ci --prefix tools/photos`. Use the [photo guide](photos.md) to mark the pockets, render the pictures and review every crop.
2. Find the design in `collection/wants.json`. Match the product, issue and printing. A title can exist in more than one series. For a confirmed Choke Wagon in pocket `7001-2`, move the complete `os4-choke-wagon` record from `wants.json` into `collection/stickers.json` under `7001-2`. Set `id` to `os4-choke-wagon`, add a note about the actual picture and set `confidence`. Preserve the sources and all other design fields. The [collection format](data.md) explains rotations and extra copies.
3. For a puzzle piece, use the matching board and position in `collection/puzzles.json`. The first square in the top row is position 1. A checklist on the other side of that piece counts once. Leave an unknown position out of the completed picture. Numbered sticker backs already count as part of their stickers.
4. Check the dated sales in `collection/market.json` before relying on any prices. The starter omits comparisons chosen for one card’s damage or special cut. Match the printing, wear and backing. Put a new sale under the stable design ID for the design or the photo ID for that copy alone. Follow the [price guide](updating-prices.md) to update the sales. Leave a value unknown when there is no good comparison.
5. In `collection/album.json`, edit `aliases`, `question` and `dedication` as desired. Add up to three photo IDs in `cover` and any loose-card page IDs in `extras`. Keep `id` and `owner` stable once the family starts saving counts.
6. Run `npm run check` with Chrome installed. Open `site/index.html` again and verify the name, first and last photos, counts, puzzle gaps and prices. Run `npm start` to test in a local browser. Browser saves can differ between a downloaded file, a local server and a published website.

## Share your finished album

Run `npm run check:public` and review the [privacy checklist](../SECURITY.md). Anyone who can visit the site can see the photos, name, starting counts and prices. Follow the [publishing instructions](../CONTRIBUTING.md#publishing) with your own destination.

Keep this project folder to update the website. After editing the collection, rebuild and upload the changed site files. Save your browser counts separately with **Download backup**.
