# Turn binder photos into individual cards

The site already has its card pictures. You only need these tools when adding photos or changing a crop. They run locally. No API key or upload is needed.

## 1. Prepare the originals

Use a separate copy of the project for a different collection. Keep unedited originals in the ignored `originals/` folder or outside the project. Keep faces, addresses and other private details outside the card area. Use an even light and photograph each page straight on. Include all four corners. Keep the order of pages and take a clear photo of each back when possible.

Use JPEG, PNG or WebP. Give each file a neutral name. The name will be visible in [frames.json](../collection/frames.json). Never put original photos or private previews in `site/`.

Run these commands from the project root with Node 22.12 or later. The first command installs Sharp inside the photo tool only.

```sh
npm ci --prefix tools/photos
node tools/photos/import.mjs preview originals/page1.jpg originals/page2.jpg
```

The tool reads the camera orientation and saves 900-pixel-wide previews in `private/previews/`. It leaves the originals alone.

## 2. Mark each visible card

Have your agent open the previews and measure the four corners of each card. Add a new numeric page ID in `collection/frames.json`. Keep old IDs stable so saved quantities still point to the right cards. The first example slot below is empty. The next card gets the ID `7001-2`.

```json
{
  "version": 1,
  "previewWidth": 900,
  "pages": {
    "7001": {
      "file": "page1.jpg",
      "slots": [
        null,
        [340,150, 560,160, 555,460, 328,452]
      ]
    }
  }
}
```

- Read pockets from left to right, one row at a time. Use up to nine slots per picture. Use `null` for an empty pocket. Ignore stacks or cards outside the intended layout.
- Record four x,y pairs in clockwise order, starting at the upper left of the paper. The next corners are upper right, lower right and lower left. Measure from the top left of the preview, with x going right and y going down. Keep sideways artwork in its original pocket orientation.
- Follow the edges of the paper. Leave room for tiny numbers and copyright marks. Treat each pocket separately because plastic pages curl.
- A front and a back get separate photo IDs. Match the two sides before counting copies. A flipped page often reverses the columns. There can be several cards in a sleeve, so compare the actual checklist and artwork before linking them.

## 3. Render, review and add the facts

```sh
node tools/photos/import.mjs render originals 7001
node tools/photos/import.mjs review 7001
node tools/photos/check.mjs
```

Give several page IDs separated by spaces to work in batches. Omit IDs to process all pages. Render replaces the two images for every selected slot. It never deletes files. If the check finds leftover photos, review them before moving them out of the published folder.

Compare `private/proofs/7001.jpg` with the original. The proof keeps blank spaces in the same positions. Check the corners, glare, numbers and neighboring artwork. Fix the measurements and run the commands again if needed. The proof and previews stay local.

The importer corrects perspective and writes a 750 × 1050 WebP and a 250 × 350 WebP thumbnail. Large images go to `site/photos/` and thumbnails to `site/photos/t/`. Only RGB pixels pass to the encoder. Camera and GPS metadata stay behind. The check verifies the expected files, dimensions and single image chunk without needing Sharp or the originals. Run `node --test tools/photos/geometry.test.mjs` after changing the crop math.

The pictures still need [catalogue records](data.md). Never infer ownership from a checklist mark or fill in illegible text from a guess. Keep all artwork true to the photo, including damage. Ask for a clearer photo if the edition depends on something you cannot see.

## Notes on this album

The 41 supplied photos have 368 visible positions, including reverse views. The last photo has an empty upper-left space. Glare from the sleeves remains visible. A fingertip covers part of the lower-left Hookey piece in `6187-7`. The first two pieces in `6185` show Hookey, while the corresponding reverse positions in `6186` show sixth-series Mold Rush checklists. Those pictures cannot establish a front-to-back match.
