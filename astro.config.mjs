import { defineConfig } from 'astro/config'
import config from './site.config.mjs'

export default defineConfig({
  site: config.homepage,
  devToolbar: { enabled: false },
})
