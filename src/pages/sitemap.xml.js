import { articles } from '../lib/blog.js'

export function GET({site}) {
  const urls = ['/', '/post/', '/gist/', ...articles.map(item => item.url)]
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => '<url><loc>' + new URL(url, site) + '</loc></url>').join('\n')}
</urlset>`, {headers:{'Content-Type':'application/xml'}})
}
