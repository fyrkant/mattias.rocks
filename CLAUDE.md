# mattias.rocks — Claude instructions

Eleventy 3 blog deployed to Cloudflare Workers (assets-only) via Alchemy v2 (`alchemy.run.ts`, `Cloudflare.Website.StaticSite`).

- `npm run dev` — local Eleventy server
- `npm run build` — builds `_site/` incl. `sample-posts/`
- `npm run build:prod` — same, with `ELEVENTY_ENV=production` (hides `sample-posts/`); used by the `prod` stage
- `npm run check` — type-checks `alchemy.run.ts` + builds (CI runs this)
- `npm run plan` / `npm run deploy` — Alchemy plan/deploy of the `prod` stage (needs `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)

## Deploys

- Push to `main` → `.github/workflows/deploy.yml`: `npm run check`, then `alchemy deploy --stage prod` (GitHub environment `production`).
- PRs → `.github/workflows/preview.yml`: stage `pr-<n>` deploys a Cloudflare Worker Preview of the prod Worker (sample posts visible), URL `https://pr-<n>-mattias-rocks.<subdomain>.workers.dev`, shown as the `preview` environment deployment on the PR. Closing the PR destroys it.

## After every git push

Fetch the run and preview URL for the pushed commit and share it with the user:

```bash
BRANCH=$(git branch --show-current)
gh api "repos/fyrkant/mattias.rocks/actions/runs?branch=${BRANCH}&per_page=3" \
  --jq '.workflow_runs[] | "\(.name) \(.status) \(.conclusion) \(.html_url)"'
gh api "repos/fyrkant/mattias.rocks/deployments?environment=preview&ref=${BRANCH}&per_page=1" --jq '.[0].id' \
  | xargs -I{} gh api "repos/fyrkant/mattias.rocks/deployments/{}/statuses" --jq '.[0] | "\(.state) \(.environment_url)"'
```

Never run `alchemy deploy`/`destroy` against `prod` from a session without the user's explicit OK.
