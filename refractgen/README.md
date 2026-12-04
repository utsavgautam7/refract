# RefractGen

A B2B code security workspace for Refractgen AI Pvt. Ltd., Nepal. The browser scans authorized GitHub repositories by URL, local folders and pasted files. The Node CLI scans local checkouts. The Cloudflare Worker stores finding locations in D1 and accepts repository-scoped CI reports. Optional Groq review notes use fixed rule descriptions.

## Run locally

Use Node 22.12 or later and npm.

    npm ci
    npm run dev

Open http://localhost:8973. The dev command builds the browser assets and applies D1 migrations locally. Run it again after changing frontend assets. To enable AI review, supply GROQ_API_KEY through the server environment before starting Wrangler. Without a credential, rule remediation remains available.

## Verify

    npm test
    REFRACTGEN_TEST_ORIGIN=http://localhost:8973 npm test
    npm run check:deploy

The second command runs the workspace integration suite against a local instance. It creates temporary accounts and removes them. The dry run packages the Worker and static assets.

## Cloudflare deployment

RefractGen runs on Cloudflare Workers and D1 at https://refractgen.tech. The DB binding in wrangler.jsonc points to the production database. A Workers route serves the apex domain and redirects www to the apex. The two hostnames use proxied DNS records. Mail continues to use Zoho.

For an update from this directory in the owning Cloudflare account:

    npm ci
    npm run build
    npx wrangler d1 migrations apply DB --remote
    npx wrangler deploy

For secret rotation, run npx wrangler secret put GROQ_API_KEY and enter a single key at the hidden prompt. Secrets already on the Worker are retained on subsequent deployments. The deployment is also available at https://refractgen.refractgen.workers.dev.

## CI scanner

Download /downloads/refractgen-scan.mjs from the running app. Run node refractgen-scan.mjs ./src with Node 22 or newer. Set REFRACTGEN_TOKEN in your CI secret store to publish. Its default endpoint is https://refractgen.tech. Set REFRACTGEN_URL to target your own deployment. A scan with no token writes JSON to stdout.

## Product behavior

GitHub imports resolve a branch, tag or commit, download supported files directly in the browser and link findings to the scanned revision. Public imports use GitHub’s anonymous API quota. Private imports use a user-provided Contents read token sent only to api.github.com. A workspace import saves the first report and the selected source together.

The Findings view searches the latest scan in each repository by rule, file path and repository, with severity and review-state filters. Selecting a result opens its exact scan and finding.

Team owners issue revocable, single-use 24-hour invitations. Members can submit reports and change review statuses. Repository tokens can only submit findings to their own repository. Accounts use email identifiers, passwords and one-time recovery keys. Mailbox ownership is not used for access control. Repositories keep the latest 100 scans. An account owner must remove other members before deleting an owned workspace through account deletion.

The scanner uses eight pattern-based checks. It does not execute source files. Generated AI notes are shown only on request. Data-handling disclosures, support channels and service terms are available at /privacy, /security, /contact and /terms.
