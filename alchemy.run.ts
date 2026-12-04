import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";

const PROD_STAGE = "prod";
const PROD_DOMAIN = "mattias.rocks";

export default Alchemy.Stack(
  "mattias-rocks",
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state(),
  },
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage;
    const isProd = stage === PROD_STAGE;

    // Assets-only Worker serving Eleventy's _site output
    const site = yield* Cloudflare.Website.StaticSite("Blog", {
      // prod gets a stable name and the custom domain; other stages keep
      // Alchemy's generated names so they never collide
      name: isProd ? "mattias-rocks" : undefined,
      domain: isProd ? PROD_DOMAIN : undefined,
      // build:prod hides sample-posts/ (see .eleventy.js)
      command: isProd ? "npm run build:prod" : "npm run build",
      outdir: "_site",
      assets: { notFoundHandling: "404-page" },
      dev: { command: "npm run dev" },
    });

    return { url: site.url };
  }),
);
