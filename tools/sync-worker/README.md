# Sync server (Cloudflare Worker + D1, free plan)

Stores each person's encrypted sync file so the app can sync without a GitHub account.
The server only ever receives data that the app has already encrypted with the person's passphrase.

Deploy (once, from this folder):

    npx wrangler login
    npx wrangler d1 create japanese-study-sync      # copy the database_id it prints into wrangler.toml
    npx wrangler d1 execute japanese-study-sync --remote --file=schema.sql
    npx wrangler deploy                             # prints the https://japanese-study-sync.<name>.workers.dev URL

Then set SERVER in js/sync.js to that URL.
