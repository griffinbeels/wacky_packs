---
paths:
  - "collection/market.json"
  - "tools/catalogue.mjs"
  - "src/model.js"
  - "src/collection.js"
---
# Check a price from the sale to the screen

A price follows the actual copy, the printed design or a related sale. The collector sees this in the **Value** tab. The source date is the recorded sale day. The review date is `asOf`. Opening the page does not change either date.

| # | Step | Check | Module | Probe | Change in an isolated test | A bad value shows | A bad probe shows |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Record a sale | Dated evidence and USD median | `collection/market.json` | `node tools/market/check.mjs` | Run the command with `--recalculate` on a scratch JSON copy | The middle price or sample size disagrees with the sale rows | The file is missing or cannot parse |
| 2 | Match the copy | A photo and a regular design can have different prices | `tools/catalogue.mjs` | `node --test tests/portable.test.mjs` and inspect the compiled quotes | Use a regular design and a discounted first copy in the test data | A new collector inherits damage or a printing premium | No card with the test ID exists |
| 3 | Count pieces | Singles and set totals use integer cents and count each card once | `src/model.js` | `npm test` | Give one of each position to a new collector and remove one | Extra pieces vanish or the set price gets added twice | No puzzle is present in the fixture |
| 4 | Show the total | Coverage, estimates, single prices and the set alternative agree | `src/collection.js` | `npm run smoke` | Add one known card, visit Value, then remove it | The count or amount does not return to its start | Chrome cannot start or the page does not load |

## Counterfactual recipe

In a scratch copy of the data, give a sticker an explicit design ID and a regular comparison. Set its first photo quote to a different sale. Test that the photo owner gets the special value once. A new collector and all further copies should get the regular rate. The regression test named “Only a pictured copy” demonstrates this with known examples. When updating real prices review the dated evidence and any pinned snapshot expectations together.

To check the value of a partial puzzle, open **Puzzles**, then **Show full puzzle** on Boozo. Go back. Kim still has seven positions and needs 3 and 6. The picture has no value or quantity. **Value** shows the same estimates, and **Puzzle prices** lists the four finished sets. The browser check saves and compares the counts and total across this visit.

## Failure catalogue

- December 29, 2026. Release review found that the first photo’s rate went to a new collector as well. The test observed 75 cents in place of 225 cents. Separate design and photo prices now enter the model independently.
- December 29, 2026. A seller grouped two different corners in one listing. Both positions now show that they use a related sale. The price guide explains the distinction.
