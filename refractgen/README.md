# RefractGen

A B2B code security workspace for RefractGen AI Pvt. Ltd., Nepal. The browser and Node CLI scan authorized local files. The Cloudflare Worker stores finding locations in D1 and accepts repository-scoped CI reports. Optional Groq review notes use fixed rule descriptions.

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

Use the Cloudflare account that owns refractgen.tech. Create a dedicated D1 database with wrangler d1 create refractgen, then set the returned database_id in the DB entry in wrangler.jsonc. Build the app and apply migrations to that database.

    npm ci
    npm run build
    npx wrangler d1 migrations apply DB --remote
    npx wrangler secret put GROQ_API_KEY
    npx wrangler deploy

Enter a single Groq key at Wrangler's hidden prompt or in the dashboard secret field. Keep server credentials out of source control and build logs. Verify the workers.dev deployment before assigning the company domain. The web hostname previously served another application. Preserve existing Zoho MX and email authentication records when changing the web route.

## CI scanner

Download /downloads/refractgen-scan.mjs from the running app. Run node refractgen-scan.mjs ./src with Node 22 or newer. Set REFRACTGEN_TOKEN in your CI secret store to publish. Its default endpoint is https://refractgen.tech. Set REFRACTGEN_URL to target your own deployment. A scan with no token writes JSON to stdout.

## Product behavior

Team owners issue revocable, single-use 24-hour invitations. Members can submit reports and change review statuses. Repository tokens can only submit findings to their own repository. Accounts use email identifiers, passwords and one-time recovery keys. Mailbox ownership is not used for access control. Repositories keep the latest 100 scans. An account owner must remove other members before deleting an owned workspace through account deletion.

The scanner uses eight pattern-based checks. It does not execute source files. Generated AI notes are shown only on request. Data-handling disclosures, support channels and service terms are available at /privacy, /security, /contact and /terms.
