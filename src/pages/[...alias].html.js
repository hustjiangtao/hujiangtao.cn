import config from '../../site.config.mjs'
import { aliases } from '../lib/blog.js'

export function getStaticPaths() {
  return Object.entries(aliases).map(([alias,url]) => ({ params: {alias}, props: {url} }))
}

export function GET({ props, site }) {
  const href = encodeURI(props.url)
  const title = config.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  return new Response(`<!doctype html><meta charset="utf-8"><title>${title}</title>
    <link rel="canonical" href="${new URL(href,site)}"><script>location.replace("${href}" + location.search + location.hash)</script>
    <meta http-equiv="refresh" content="0;url=${href}"><a href="${href}">继续阅读</a>`, {
    headers: { 'Content-Type':'text/html; charset=utf-8' }
  })
}
