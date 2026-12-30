# Working on an album

You can open `site/index.html` offline. Keep the rest of `site/` beside it. For your own photo collection, [create a separate project](docs/new-album.md). A generated project is already separate.

## Set up

Use Node.js 22.12 or newer. Run these commands at the project root.

| Task | Command |
| --- | --- |
| See what is ready | `node tools/doctor.mjs` or `node tools/doctor.mjs --json` |
| Preview without installing packages | `npm start`. Open the printed address. Use Ctrl+C to stop. |
| Install editing tools from the lockfile | `npm ci` |
| Add the optional [photo importer](docs/photos.md) | `npm ci --prefix tools/photos` |
| Rebuild the site | `npm run build` |
| Check files before sharing | `npm run check:public` |
| Test counts, backups, links, imports and tools | `npm test` |
| Verify references, sales, build, photos and tests | `npm run check:core` |
| Exercise the website in a temporary browser | `npm run smoke` |
| Run the core and browser checks together | `npm run check` |

Set `CHROME_PATH` to the executable if the browser check cannot find Chrome or Chromium. For a local preview on a different port, set `PORT`. To save review images, set `ALBUM_SCREENSHOTS` to `private/screens`. Set these in your shell. The album needs no secrets file.

## Where to edit

| Change | Source |
| --- | --- |
| Greeting, cover and loose pages | `collection/album.json` |
| Photos and copy counts | [Photo workflow](docs/photos.md), [data fields](docs/data.md) and `tools/catalogue.mjs` |
| Series and [prices](docs/updating-prices.md) | `collection/series.json`, `collection/market.json`, `tools/reference/` and `tools/market/` |
| Totals, sorting, puzzle grouping | `src/model.js` |
| Saved collectors, backups, view links | `src/profile.js` |
| Entry, navigation, quantities, welcome | `src/app.js` and `src/welcome.js` |
| Binder, catalogue and page turns | `src/album.js`, `src/layout.js`, `src/turn.js` and `site/css/turn.css` |
| Puzzles, value and [preview art](docs/puzzle-art.md) | `src/collection.js`, `src/dialogs.js` and `collection/previews.json` |
| Card details and sale links | `src/card.js` and `src/evidence.js` |
| Lighting, gestures and settings | `src/tilt.js`, `src/interactions.js` and `src/settings.js` |
| Buttons and appearance | `src/ui.js`, `site/index.html` and `site/css/` |
| Starter contents and public files | `tools/blank-collection.mjs`, `tools/new-album.mjs` and `tools/public-files.mjs` |
| Build, preview and publishing | `tools/build.mjs`, `tools/serve.mjs` and `tools/publish.mjs` |

Read [AGENTS.md](AGENTS.md) for the rules that keep saved albums working. A data change flows from `collection/*.json` through `tools/catalogue.mjs` to `site/catalogue.js` and `site/evidence.js`. The build bundles `src/app.js` into `site/binder.js`. Regenerate all three with `npm run build`. The build uses the existing card crops and needs no originals.

## Before sharing a change

1. Make a small change and add a test for what the collector should see. The example has extra tests for its own data and screens. Keep reusable tests independent of that collection.
2. When adding a project file that a new album needs, include it in `tools/new-album.mjs`. Add shared website assets to `siteTemplate` in `tools/public-files.mjs`. For a puzzle picture, follow the [preview format](docs/data.md#full-puzzle-previews).
3. Run the checks for your change and inspect the result. Test desktop and phone layouts after visible changes. When changing page size, check the breakpoints in `src/app.js`, measurements in `src/layout.js` and the corresponding CSS together. Watch a turn in both directions. Verify that the landed card opens.
4. Follow the [privacy checklist](SECURITY.md). Stage only reviewed paths. Review `git status --short`, `git diff --cached --stat` and `git diff --cached`. Include updated generated files. Describe what changed, how you tested it and any gaps. Use a made-up collector and sample data for reports.

## Update the sample tour

The sample README has a GitHub video player, an MP4 download and a timed text version. Record only reviewed public screens in a fresh browser profile. Keep the captions above the album so the player controls leave them visible when paused. Check the recording and its metadata for personal details. Keep raw takes in `private/`.

For a new cut, replace `docs/wacky-packages-tour.mp4`, update the video attachment and text in the sample README, then test both links signed out on a phone and desktop. The player and the download should show the same cut. The website and new albums do not need the recording.

## Publishing

Keep [the MIT license](LICENSE) with the original code and [the scope notice](site/LICENSE.txt) with the site. Check [the artwork credits](docs/artwork.md) and obtain permission for materials you share. The software license excludes photos, scans, graphics, text, data and third-party materials.

Run `npm run check`, review the results and run `npm run check:public` on the folder you intend to publish. For a static host, upload only the contents of `site/`, including its subfolders. Keep the source project for future edits. A public site reveals the greeting, pictures, starting inventory, prices and public notes. Get the collector’s permission first.

### GitHub Pages

Use your own empty GitHub repository. Sign in using your usual Git client. No credentials belong in the project or remote URL. Install Git with `git subtree`. A generated folder starts with no Git history or remote. For that folder only, create the first commit from reviewed paths.

```sh
git init -b main
npm run check
git add -- .gitignore AGENTS.md CLAUDE.md CONTRIBUTING.md LICENSE README.md SECURITY.md package.json package-lock.json collection docs site src tests tools
git status --short
git diff --cached --stat
git diff --cached
```

Check every staged path, including the photos. If you are reusing an existing repository, keep its history and verify where `origin` points in your Git client. For the new folder, replace `YOUR-NAME` and `YOUR-REPO` below.

```sh
git commit -m "Start the sticker album"
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
node tools/publish.mjs --site-only --dry-run
```

A dry run stays local and shows the commits and branches. It cannot confirm who owns the remote. From a clean `main`, choose **one** command after the owner approves.

| Command | What goes to `origin` |
| --- | --- |
| `npm run deploy:site` | The website and its Git history on `gh-pages`. Your local source branch stays on your computer. |
| `npm run deploy` | The source and its history on `main` and the website history on `gh-pages`. |

Both run the release checks. Never force a rejected push. For the first deployment, open **Settings → Pages**, choose **Deploy from a branch**, then **gh-pages** and **/(root)**. Save and wait for the build. [GitHub’s Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) cover these settings.

Open the published address and check images and navigation. To test a published project, set `ALBUM_URL` to its public address, including the trailing slash, then run `npm run smoke`. Clear that variable before local checks. Download a browser backup before switching devices or addresses.
