# Wacky Packages agent guide

This is a static sticker album. It opens offline from `site/index.html`. The browser stores each collector’s edits. There is no backend, account, API key or AI service to set up.

## Start in the right folder

1. From the project root use Node.js 22.12 or later. Run `node tools/doctor.mjs --json` before installing anything. It reports the album, counts, tools, errors and next steps. Missing optional tools do not mean a broken collection.
2. **sample** includes the photographed example and its regression tests. For a different family, run `node tools/new-album.mjs ../family-album "Alex Lee"` with their preferred display name. The parent must exist and the new folder must not. Change into that folder. The generator leaves this checkout alone.
3. **portable** is already a separate project. Work here when it belongs to the collector. Only create another folder if this is a handout for a different person. An empty binder has zero cards and can still list hundreds of designs.
4. Check existing changes and preserve other work. Keep originals in `originals/` and proofs, notes and backups in `private/`. Never commit them or paste credentials into files, commands or chat. A name picks a binder. It offers no privacy. Treat every record and picture you distribute as public. The [MIT license](LICENSE) covers original code only. Keep the [scope notice](site/LICENSE.txt) with the site.

## Pick the smallest useful check

| Goal | Start here | Check |
| --- | --- | --- |
| Open the album | `site/index.html` or `npm start` | No install needed. Open the local URL it prints. |
| Add photos | [Photo guide](docs/photos.md), `collection/frames.json`, `tools/photos/` | `npm ci --prefix tools/photos` for import only. Inspect the proof beside each original. |
| Identify a card | [Collection format](docs/data.md), `collection/`, `tools/catalogue.mjs` | `node tools/reference/check.mjs --complete` |
| Price a copy | [Market guide](docs/updating-prices.md), `collection/market.json` | `node tools/market/check.mjs` |
| Change counts, saved data or UI | `src/`, `site/index.html`, `site/css/`, [module map](CONTRIBUTING.md#where-to-edit) | `npm test` and `npm run smoke`. Use a temporary browser profile. |
| Share files | [Privacy checks](SECURITY.md) | `npm run check:public` works before install. Inspect the staged diff and images too. |

Run `npm ci` once for editing. Run `npm run build` after data or source changes. Commit the rebuilt `site/binder.js`, `site/catalogue.js` and `site/evidence.js` alongside the changes. Never hand-edit them. Use `npm run check:core` without a browser. Before release run `npm run check` with Chrome or Chromium available. Report any skipped check. Only publish to a verified destination when the owner asks.

## Keep a collector’s work intact

- Read the [glossary](docs/glossary.md). Work through one photographed page first. Count physical copies. Match a back to its front only with evidence. A checkmark or a second photo alone cannot prove another copy. Each photo ID belongs to one side exactly once.
- Move a known design from `wants.json` into `stickers.json` under its photo ID. Keep the design key as `id`. Keep existing album IDs, owner names, photo IDs and design IDs stable. Add aliases for spelling variations. Preserve backup and view-link readers. Version any new format.
- Check the print, issue, backing and condition against sources you open. Save public links. Record uncertainties and missing views. A related sale differs from an exact match. Keep unknown prices `null`. A full puzzle preview must never affect ownership or prices.
- Preserve relative paths, lazy pictures, the Chrome 65 build target and fallbacks. Keep the welcome prompt short. Respect reduced motion and keyboard, touch and phone Back. Keep main targets at least 44 CSS pixels. Verify a 320 px phone, 200% text and desktop views at 1280 × 720 and 1468 × 800. A desktop page should fit the window. Phones and enlarged text may scroll.
- Finish with the changed files, checks run, unconfirmed cards and how to open the result. Keep local work local unless the owner authorizes sharing.
