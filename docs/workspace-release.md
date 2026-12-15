# Shipping a workspace change

The repository root and `web/` build different applications. A passing root build does not verify the wallet. Run the following from a clean checkout with Node 20 for the workspace:

```sh
npm ci --ignore-scripts
node --test api/src
(cd web && npm install --ignore-scripts && npm test && npm run build)
npx playwright install chromium
(cd web && npm run preview -- --host 127.0.0.1 --port 4174 --strictPort)
```

In a second terminal run `node tests/wallet.browser.mjs`. Run `node tests/workspace.mjs` when present. Test the root calculator separately with Node 22 using `npm ci --ignore-scripts && npm test && npm run build`.

## Page contract

`web/src/main.jsx` eagerly imports every JSX module in `pages/`. Export a unique hash as `path`, a short `title` and a default React component. Keep helpers outside this directory. Hidden pages stay mounted. Declare hooks before an inactive return and gate requests on `active`; clean them up on navigation. Do not mutate `records`.

`cents` includes the USD fee. Subtract `fee` once before conversion. `received` is destination minor units, never a USD subtotal. Confirm USD 100 to GHS in Studio: USD 0.50 fee, GHS 1,532.30 payout. Match by reference rather than recipient name. Reload to verify session data clears.

## Release evidence

Record the reviewed head SHA, CI links, browser widths, preview URLs and previous working deployment ID. Verify both static hosts serve `web/dist` and the Render API responds at `/health`. Leave authentication off until the separate [account checks](demo-account.md) pass. A database migration is not part of a frontend release.

If a preview regresses, do not promote it. After promotion, restore the recorded deployment on the affected host and repeat the same smoke checks. Revert the offending merge via review; do not reset shared history.
