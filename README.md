# mattias.rocks

Personal blog. [Eleventy 3](https://www.11ty.dev/) static site, deployed to Cloudflare Workers with [Alchemy](https://alchemy.run) v2.

## Develop

```sh
npm install
npm run dev
```

Posts live in `posts/` (`*.draft.md` are ignored). `sample-posts/` are test posts, shown locally and hidden in production.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: `npm run check`, then `alchemy deploy --stage prod`, which builds with `npm run build:prod` and uploads `_site/` as an assets-only Worker on `mattias.rocks`.

Each same-repo PR gets a preview (`.github/workflows/preview.yml`): stage `pr-<n>` is deployed as a [Cloudflare Worker Preview](https://developers.cloudflare.com/workers/previews/) of the prod Worker and destroyed when the PR closes.

Manual: `CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… npm run deploy` (or `npm run plan` to preview). Alchemy state is stored in Cloudflare (`Cloudflare.state()`).
