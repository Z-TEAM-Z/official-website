import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import preact from '@astrojs/preact';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import solidJs from '@astrojs/solid-js';
import svelte from '@astrojs/svelte';
import vue from '@astrojs/vue';
import { defineConfig, envField } from 'astro/config';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
// import node from '@astrojs/node';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicEnv = { access: 'public', context: 'server', optional: true };

// https://astro.build/config
export default defineConfig({
  site: 'https://z-team-z.github.io',
  base: '/official-website',

  env: {
    schema: {
      EXAMPLE_STR: envField.string(publicEnv),
      EXAMPLE_INT: envField.number(publicEnv),
      EXAMPLE_FLOAT: envField.number(publicEnv),
      EXAMPLE_BOOL: envField.boolean(publicEnv),
      EXAMPLE_ENUM: envField.enum({ ...publicEnv, values: ['test', 'test2'] }),
    },
  },

  prefetch: true,

  integrations: [
    preact({ compat: true, devtools: true, include: ['**/components/preact/**'] }),
    react({ include: ['**/components/react/**'] }),
    vue({ include: ['**/components/vue/**'], appEntrypoint: path.resolve(__dirname, 'src', 'endpoints', 'vue.ts') }),
    solidJs({ include: ['**/components/solid/**'], devtools: true }),
    svelte({}),
    mdx({}),
    partytown({}),
    sitemap({}),
  ],

  // adapter: node({
  //   mode: 'standalone',
  // }),

  experimental: {
    logger: {
      entrypoint: pathToFileURL(path.resolve(__dirname, 'src', 'libs', 'logger', 'index.js')).href,
      config: {
        level: 'info',
      },
    },
  },
});
