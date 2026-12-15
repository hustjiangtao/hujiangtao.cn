import rules from '../lib/robots.txt?raw'

export function GET({ site }) {
  return new Response(`${rules.trimEnd()}\nSitemap: ${new URL('/sitemap.xml', site)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
}
