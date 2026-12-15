// Check the production output without starting a network server.
import config from '../src/lib/config.mjs'
import { chromium } from 'playwright'
import { readFile, access } from 'node:fs/promises'
import assert from 'node:assert/strict'

const { outDir } = config
const browser = await chromium.launch(process.env.CHROME ? { channel:'chrome' } : {})
try {
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  page.setDefaultTimeout(4000)
  const issues = []
  const local = 'http://localhost'
  const pathFor = url => {
    const path = decodeURIComponent(new URL(url,local).pathname)
    return outDir+path+(path.endsWith('/')?'index.html':'')
  }
  page.on('pageerror',e=>issues.push(e.message))
  await page.route('**/*', async route=>{
    const url=route.request().url()
    if(!url.startsWith(local+'/')) return route.abort()
    const path=pathFor(url)
    try { await route.fulfill({path}) }
    catch { issues.push(path); await route.abort() }
  })
  async function visit(path, shot) {
    await page.goto(local+path)
    await page.evaluate(()=>document.fonts.ready)
    const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(overflow>1) issues.push(path+' overflow '+overflow)
    if(shot && process.env.SCREENSHOTS) await page.screenshot({path:'/tmp/hjt-'+shot+'.png'})
  }
  const entries=JSON.parse(await readFile(outDir+'/search.json','utf8'))
  const links=new Set()
  for (const {url} of entries) {
    await visit(url)
    const info=await page.evaluate(()=>({
      links:[...document.links].filter(a=>a.origin===location.origin).map(a=>a.pathname+a.hash),
      broken:document.body.innerText.includes('[[toc]]') || document.querySelectorAll('h1').length!==1
    }))
    if(info.broken) issues.push(url+' markup')
    info.links.forEach(link=>links.add(link))
  }
  for (const link of links) {
    const [path,hash] = link.split('#')
    try {
      const file = pathFor(path)
      await access(file)
      if(hash && !(await readFile(file,'utf8')).includes('id="'+decodeURIComponent(hash)+'"')) issues.push(link)
    } catch { issues.push(link) }
  }
  console.log(entries.length+' articles, '+links.size+' links checked',issues)
  await visit('/','mobile')
  await page.click('#menu')
  await page.click('nav a[href="/post/"]')
  await page.click('[data-filter="Python"]')
  assert.equal(await page.locator('.rows li:visible').count(), entries.filter(item=>item.category==='Python').length)
  await page.click('#theme')
  await visit('/','night')
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  await page.click('#theme')
  await page.click('#search')
  await page.fill('dialog input','MySQL 常用操作')
  await page.click('.results a:first-of-type')
  await page.waitForSelector('pre button')
  await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:local})
  await page.click('pre button')
  await page.waitForSelector('text=已复制')
  await visit('/contact/')
  await visit('/about/')
  await visit('/gist/')
  await visit('/post/Linux/2019-11-13-centos-user-manage.html')
  await page.waitForSelector('.prose')
  await page.setViewportSize({width:1280,height:860})
  await visit('/post/','archive')
  await visit('/post/Linux/2019-11-13-centos-user-manage/','reading')
  await visit('/','desktop')
  await page.keyboard.press('Control+k')
  await page.fill('dialog input','qzzzzzzz')
  await page.waitForSelector('text=没有找到相关文章，请换个关键词')
  await page.keyboard.press('Escape')
  assert.deepEqual(issues,[])
  console.log('Browser checks passed')
} finally { await browser.close() }
