import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";

const PROD_STAGE = "prod";
const PROD_DOMAIN = "mattias.rocks";
const PROD_WORKER = "mattias-rocks";

export default Alchemy.Stack(
  "mattias-rocks",
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state(),
  },
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage;
    const isProd = stage === PROD_STAGE;
    // `pr-<n>` stages deploy as Cloudflare Worker Previews of the prod
    // Worker: https://pr-<n>-mattias-rocks.<subdomain>.workers.dev
    const isPr = /^pr-\d+$/.test(stage);

    // Assets-only Worker serving Eleventy's _site output
    const site = yield* Cloudflare.Website.StaticSite("Blog", {
      // prod gets a stable name and the custom domain; other stages keep
      // Alchemy's generated names so they never collide
      name: isProd ? PROD_WORKER : undefined,
      // www 301s to the apex (zone redirect rule, never hits the Worker)
      domain: isProd
        ? { name: PROD_DOMAIN, redirects: [`www.${PROD_DOMAIN}`] }
        : undefined,
      // build:prod hides sample-posts/ (see .eleventy.js)
      command: isProd ? "npm run build:prod" : "npm run build",
      outdir: "_site",
      assets: { notFoundHandling: "404-page" },
      dev: { command: "npm run dev" },
      preview: isPr
        ? {
            of: PROD_WORKER,
            message: process.env.PREVIEW_MESSAGE,
            tag: process.env.GITHUB_SHA,
          }
        : undefined,
    });

    return { url: site.url };
  }),
);
