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
