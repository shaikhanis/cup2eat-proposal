# Cup2Eat independent pitch

Use Node 24 with Chrome installed. Run npm ci then in PowerShell:

    $env:OWNER_KEY = [guid]::NewGuid().ToString()
    npm.cmd start

Open http://127.0.0.1:4173/ and use #owner with your session key. Use synthetic records only. SQLite defaults to pitch.db. Set DATABASE outside Dropbox for an unsynced database. Restart to revoke the key. Keep this loopback review server private.

Public preview uses no server. Publish via git subtree split --prefix public -b preview then git push origin main preview with Pages configured for preview root. Never copy the database. Require written approval, verified content, authenticated hosting, secure sessions, privacy controls, order reconciliation and approved messaging, shipping and payment services before launch.

## QA walkthrough

[Desktop](test-results/1440.png) · [Phone](test-results/390.png)

Explore cups → search Vanilla → choose quantity → bag → review. Try sample and wholesale separately with fictional information. Open a draft without sending. Locally consent and save, then unlock the workspace, edit stock, review leads and change order status.

Run npm run build (syntax only), npm run lint, npm run typecheck (non-strict JS), node --test math.test.mjs and npm test. Pass the Pages URL to node qa.mjs for remote checks.

Local Chrome Playwright passed eight widths from 320 to 1920 for hero overflow and image loading, hash reloads, calculator, empty search, bag, three enquiry previews, keyboard navigation, local saves, anonymous access rejection, inventory and order updates, rate limiting and page exceptions. Reduced motion enabled. Screenshots capture the first viewport. No comprehensive screen reader, load, network outage or physical device testing. Owner status changes are manual. Stock is independent of order status. No automatic payment or fulfilment.

## Website management
Open http://127.0.0.1:4173/owner.html after starting the local server. On the Website tab edit the headline, introduction, announcement, story, address, WhatsApp and FAQ. On Catalogue update the five existing products. Use Enquiries to filter, quote, dispatch, track and reorder. Lock before leaving. Enquiries and edits use SQLite. Use synthetic data only. Saved items and bags use browser storage.

To enable the optional Publish preview button on the owner machine set $env:ALLOW_PREVIEW_PUSH = 'yes' before starting Node. Git needs push access to the preview branch. Review every website field and product description, price, pack and stock before typing PUBLISH. This creates a public Git commit. Private records, batch data and notes stay on the local server. GitHub Pages cannot host the private workspace. Refresh the preview after the Pages build finishes.

Edit layout.html and run npm run build to regenerate page shells. Run node --test math.test.mjs publisher.test.mjs and npm test. The expanded suite checks 14 URLs at four widths, persistent saved products, bag edits, search and the local editor. The publish action is opt-in and excluded from browser tests. For code releases after publishing content, first merge the preview branch content changes into public/store.json and public/products.json. Merge the rebuilt public subtree with the remote preview branch and resolve any conflicts before pushing. Avoid force pushes.
