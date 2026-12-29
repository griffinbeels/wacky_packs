# Start a family album

You can try the catalogue without changing any files. Enter a new name in the browser and add cards with **+**. Your counts stay in that browser. Use the person button to download a backup.

For a separate website with your own photos and greeting, use a computer with Node 22.12 or newer. An agent with access to your project folder and pictures can do these steps for you.

## Make a fresh copy

From the project folder, run this command. Use your own folder and name.

```sh
node tools/new-album.mjs ../family-album "Alex Lee"
```

The parent folder must exist. Use a new folder outside the website. The tool refuses to replace any existing folder. It works locally and leaves the original project in place.

Open `family-album/site/index.html` in a browser. Enter **Alex Lee** and choose **Yes** to see the new photo binder. Its first count is zero. The tool keeps the known sticker designs, series histories, puzzle layouts, [finished puzzle pictures](puzzle-art.md) and general sales. It leaves out the other family’s names, photos, copy notes, marks and counts. It gives each new album its own ID so saved counts stay separate.

## Give the new folder to your agent

Use an agent and photo tools you already have access to. Keep pictures in `originals/` inside the new folder. Use plain file names, such as `page1.jpg`. Give your agent the following request.

> Work in this new album only. Read the agent guide, the photo instructions and the collection format. My photos are in order in originals/. Keep the originals private. Show me the cropped cards, match both sides of each card and look for extra copies. Use the existing checklist and stable design IDs. Check the release, rarity and sales for each card against the sources. Mark anything you cannot tell. Include only the cards the photos show. Build the website and test it on a small screen. Show me which cards still need a clearer picture. Keep the result local until I ask you to publish it.

## Add the first picture

1. In the new folder, install the build tools. Run `npm ci` and `npm ci --prefix tools/photos`. Use the [photo guide](photos.md) to mark the pockets, render the pictures and review every crop.
2. Find the design in `collection/wants.json`. Match the product, issue and printing. A title can exist in more than one series. For a confirmed Choke Wagon in pocket `7001-2`, move the complete `os4-choke-wagon` record from `wants.json` into `collection/stickers.json` under `7001-2`. Set `id` to `os4-choke-wagon`, add a note about the actual picture and set `confidence`. Preserve the sources and all other design fields. The [collection format](data.md) explains rotations and extra copies.
3. For a puzzle piece, use the matching board and position in `collection/puzzles.json`. The first square in the top row is position 1. A checklist on the other side of that piece counts once. Leave an unknown position out of the completed picture. Numbered sticker backs already count as part of their stickers.
4. Check the dated sales in `collection/market.json` before relying on any prices. The starter omits comparisons chosen for one card’s damage or special cut. Match the printing, wear and backing. Put a new sale under the stable design ID for the design or the photo ID for that copy alone. Follow the [price guide](market.md#updating-prices) to update the sales. Leave a value unknown when there is no good comparison.
5. In `collection/album.json`, edit `aliases`, `question` and `dedication` as desired. Add up to three photo IDs in `cover` and any loose-card page IDs in `extras`. Keep `id` stable once the family starts saving counts.
6. Run `npm run check` with Chrome installed. Open `site/index.html` again and verify the name, first and last photos, counts, puzzle gaps and prices. Run `npm start` to test in a local browser. Browser saves can differ between a downloaded file, a local server and a published website.

## Share your finished album

You can host the contents of `site/` on a static website. The album runs without server software or an account. Review the files before publishing. Anyone who can visit the site can see the photos, names, starting counts and prices. The name question chooses a binder. It does not lock the pictures.

Keep this project folder to update the website. After editing the collection, rebuild and upload the changed site files. Save your browser counts separately with **Download backup**.
