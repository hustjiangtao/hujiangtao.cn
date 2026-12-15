// Run after building all sites. Never connect to a configured remote.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { sites, siteConfig } from '../src/lib/config.mjs'
import { validateTargets, verifyBuild } from '../scripts/release.mjs'

const first = siteConfig()
const search = readFileSync(first.outDir + '/search.json', 'utf8')
const entries = JSON.parse(search)
const assets = new Set(sites.flatMap(({domain}) =>
  existsSync('site-assets/'+domain) ? readdirSync('site-assets/'+domain) : []))

for (const { domain } of sites) {
  test(`${domain} has the shared posts and its own site metadata`, () => {
    const site = siteConfig(domain)
    verifyBuild(site)
    const read = path => readFileSync(site.outDir + path, 'utf8')
    assert.equal(read('/search.json'), search)
    assert.equal(JSON.parse(read('/manifest.json')).name, site.title)
    assert.ok(read('/contact/index.html').includes(`href="${site.homepage}/">${domain}</a>`))
    assert.ok(read('/robots.txt').includes('Sitemap: '+site.homepage+'/sitemap.xml'))
    assert.ok(read('/sitemap.xml').includes('<loc>'+site.homepage+'/</loc>'))
    for (const file of assets) {
      assert.equal(existsSync(site.outDir+'/'+file), existsSync('site-assets/'+domain+'/'+file))
    }
    for (const url of ['/', '/post/', '/gist/', '/about/', '/contact/', ...entries.map(e=>e.url)]) {
      const html = read(url+'index.html')
      assert.ok(html.includes(`rel="canonical" href="${site.homepage}${encodeURI(url)}"`), url)
      assert.equal(html.includes('href="https://beian.miit.gov.cn/"'), Boolean(site.icp))
      if (site.icp) assert.ok(html.includes(site.icp))
    }
  })
}

test('refuse missing, placeholder, ambiguous and overlapping destinations', () => {
  const site = { domain:'one.test', title:'One', remote:'storage:blog/one' }
  const other = { domain:'two.test', title:'Two', remote:'storage:blog/two' }
  validateTargets([site, other], [site, other])
  for (const remote of ['', 'storage:', '../local', 'storage:blog/../other', 'storage:blog/',
                        'storage:blog', 'storage:blog/two', 'storage:blog/two/blog']) {
    const invalid = {...site, remote}
    assert.throws(() => validateTargets([invalid], [invalid,other]), remote)
  }
  assert.throws(() => validateTargets([{...site, domain:'site-2.example.com'}], []))
  assert.throws(() => validateTargets([{...site, title:'站点二（待填写）'}], []))
})
