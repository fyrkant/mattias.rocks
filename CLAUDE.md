# mattias.rocks — Claude instructions

Eleventy 3 blog deployed to Cloudflare Workers (assets-only) via Alchemy v2 (`alchemy.run.ts`, `Cloudflare.Website.StaticSite`).

- `npm run dev` — local Eleventy server
- `npm run build` — builds `_site/` incl. `sample-posts/`
- `npm run build:prod` — same, with `ELEVENTY_ENV=production` (hides `sample-posts/`); used by the `prod` stage
- `npm run check` — type-checks `alchemy.run.ts` + builds (CI runs this)
- `npm run plan` / `npm run deploy` — Alchemy plan/deploy of the `prod` stage (needs `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)

## Deploys

Push to `main` → `.github/workflows/deploy.yml` runs `npm run check` then `alchemy deploy --stage prod` (GitHub environment `production`). There are no per-PR preview deploys.

After pushing to `main`, check the deploy run:

```bash
gh api "repos/fyrkant/mattias.rocks/actions/runs?branch=main&per_page=1" \
  --jq '.workflow_runs[0] | "\(.name) \(.status) \(.conclusion) \(.html_url)"'
```

Never run `alchemy deploy`/`destroy` against `prod` from a session without the user's explicit OK.
