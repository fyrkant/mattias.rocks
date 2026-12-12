const dayjs = require('dayjs');
const pluginSyntaxHighlight = require('@11ty/eleventy-plugin-syntaxhighlight');
const advancedFormat = require('dayjs/plugin/advancedFormat');
const fs = require('fs');
const { promisify } = require('util');
const crypto = require('crypto');
const readFile = promisify(fs.readFile);
dayjs.extend(advancedFormat);

const hashPath = async (path) => {
  // Hash the source file, not _site: passthrough copy may not have run yet
  const file = await readFile(`.${path}`);
  const hash = crypto.createHash('sha512').update(file).digest('hex');
  return `${path}?hash=${hash.substr(0, 10)}`;
};

module.exports = async function (eleventyConfig) {
  // Hide test posts in production (Alchemy prod stage runs `npm run build:prod`;
  // CONTEXT covers Netlify until it's retired). Show them elsewhere and locally.
  if (process.env.ELEVENTY_ENV === 'production' || process.env.CONTEXT === 'production') {
    eleventyConfig.ignores.add('sample-posts/');
  }

  const { default: EleventyVitePlugin } = await import("@11ty/eleventy-plugin-vite");
  eleventyConfig.addPlugin(EleventyVitePlugin, {
    viteOptions: { build: { emptyOutDir: false } },
  });
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPlugin(pluginSyntaxHighlight);
  eleventyConfig.addFilter('formatDate', (val) => {
    return dayjs(val).format('dddd, Do of MMMM YYYY');
  });
  eleventyConfig.addFilter('isoDate', (val) => {
    return dayjs(val).format('YYYY-MM-DD');
  });
  eleventyConfig.addPassthroughCopy('img');
  eleventyConfig.addNunjucksAsyncFilter('addHash', (path, cb) => {
    hashPath(path).then((x) => cb(null, x)).catch((e) => cb(e))
  });
};
