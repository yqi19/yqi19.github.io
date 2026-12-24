# RoboJudge 2 collection service

Application source for the submission API, admin UI and database migrations. The official service uses Cloudflare D1 on Sites. Each confirmed record is archived in a private Hugging Face dataset. No model, cron job or background agent runs. The hosted platform supplies the Vinext scaffold and routing. The included standalone entry runs the API separately for local testing.

## Local API

Use Node 22 or later, Wrangler 4 and a local D1 database. Create a local `wrangler.toml` with the following content. Never put credentials or production data in a public directory.

```toml
name = "robojudge-local"
main = "entry.ts"
compatibility_date = "2026-05-15"
[[d1_databases]]
binding = "DB"
database_name = "robojudge-local"
database_id = "00000000-0000-0000-0000-000000000000"
migrations_dir = "drizzle"
```

```sh
npx wrangler@4 d1 migrations apply DB --local
npx wrangler@4 dev --local --ip 127.0.0.1 --port 8853
```

Serve the parent directory on a different port using the parent README. On localhost the API acknowledges validated D1 writes without external archiving if the Hub secret is absent. Use synthetic data only.

## Hosted application

- In a Vinext starter place the React dashboard under `app/`. Route requests starting with `/api/` to `reviews(request, env)` before framework rendering. Set the D1 binding to `DB`, apply the SQL files in order and use the supplied types. Serve a copy of the public front-end assets in `public/annotate/` for signed-in same-origin review. Copy only the static site files, examples and media. Exclude the backend, private files and repository metadata.
- For a fork update the assignment catalog, host in `../cloud.js`, approved frontend origins, links and the fixed dataset URL in `worker/archive.ts`. Use a private dataset and server-side secret `HF_REVIEW_WRITE` restricted to that repository. Set a separate strong `REVIEW_ADMIN` secret for private exports. Set `REVIEW_INVITE` to require an additional reviewer code. Use hosting permissions to control who can reach the service.
- The two review queues contain one JSONL file per receipt under `records/{kind}/{clip}/`. Admin-only synthetic checks go under `checks/`. An HTTP 202 keeps the submission pending until a retry finishes the archive. Retries reuse the same receipt. If a device is lost an administrator can retry pending archives from the dashboard.
- The browser retains drafts and pending submissions locally. It never stores a Hub credential. Direct HTTP clients can supply an Origin header, so the origin check is not an identity check. Reviewer IDs are self-reported. Older exports without receipt IDs or playback data need separate review before importing.
- The dashboard reads only after checking its administrator key. The import control accepts the current submitted JSONL backup format. A repeated import checks ID and payload. Export defaults to the latest received review per name and clip. Uncheck this filter to audit earlier submissions.
