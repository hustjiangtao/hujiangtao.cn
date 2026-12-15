import { cpSync, existsSync } from 'node:fs'
import { defineConfig } from 'astro/config'
import config from './src/lib/config.mjs'

export default defineConfig({
  site: config.homepage,
  outDir: config.outDir,
  devToolbar: { enabled: false },
  integrations: [{
    name: 'site-assets',
    hooks: {
      'astro:build:done': ({ dir }) => {
        // Search engine ownership files belong only to the matching domain.
        const assets = new URL(`./site-assets/${config.domain}/`, import.meta.url)
        if (existsSync(assets)) cpSync(assets, dir, { recursive: true, force: false })
      },
    },
  }],
})
