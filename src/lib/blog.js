import config from '../../site.config.mjs'
import { parse } from 'yaml'
import MarkdownIt from 'markdown-it'
import definitions from 'markdown-it-deflist'
import tasks from 'markdown-it-task-lists'
import { full as emoji } from 'markdown-it-emoji'
import container from 'markdown-it-container'
import hljs from 'highlight.js'
import legacy from './legacy.json'

const source = import.meta.glob('/docs/**/*.md', { query: '?raw', import: 'default', eager: true })
const md = new MarkdownIt({
  html: true,
  linkify: true,
  highlight(code, lang) {
    if (hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang }).value
    return ''
  }
}).use(definitions).use(tasks).use(emoji)

for (const type of ['tip','danger','warning']) {
  md.use(container, type, {
    render(tokens, i) {
      if (tokens[i].nesting < 0) return '</aside>'
      const title = tokens[i].info.trim().slice(type.length).trim() || type.toUpperCase()
      return '<aside class="note ' + type + '"><strong>' + md.utils.escapeHtml(title) + '</strong>'
    }
  })
}

// Match the old site's fragment IDs and dated permalinks.
function slug(value) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[\s!-/:-@\[-`{-~“”‘’–—]+/g, '-')
    .replace(/^-+|-+$/g,'').replace(/^(\d)/,'_$1').toLowerCase()
}

export const pages = {}
export const articles = []
for (const [file, raw] of Object.entries(source)) {
  const key = file.slice(6, -3)
  const [, front, body] = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/) || [null, '', raw]
  const data = parse(front.replace(/^<!--.*-->$/gm, '')) || {}
  const [section, topic, filename] = key.split('/')
  if (!filename) {
    let content = body.replace(/\[([^\]]+)\]\(\)/g,'$1')
    if (key === 'contact') {
      // Keep the original Markdown intact, including its email link.
      const homepage = new URL(config.homepage)
      content = content.replace(/\[[^\]]+\]\(https?:\/\/[^)]+\)/, () => `[${homepage.host}](${homepage.href})`)
    }
    pages[key] = { ...data, html: md.render(content) }
    continue
  }
  const date = filename.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || data.date
  const name = slug(filename.replace(/^\d{4}-\d{2}-\d{2}-/, ''))
  const dated = data.date.slice(0,7).replace('-', '/') + '/' + name
  const path = data.permalink === '/:regular' ? key : dated
  const url = '/' + path + '/'
  const category = section === 'gist' ? 'Gist' : topic
  articles.push({ ...data, key, section, category, body, date, path, url })
}
articles.sort((a,b) => b.date.localeCompare(a.date))
export const posts = articles.filter(item => item.section === 'post')
export const gists = articles.filter(item => item.section === 'gist')
export const categories = [...new Set(posts.map(p => p.category))].sort((a,b) =>
  posts.filter(p => p.category === b).length - posts.filter(p => p.category === a).length)

export const aliases = { about:'/about/', contact:'/contact/' }
for (const item of articles) {
  aliases[item.key] = item.url
  if (legacy[item.key]) aliases[legacy[item.key]] = item.url
}

export function renderArticle(item) {
  const tokens = md.parse(item.body.replace(/^## 目录\s*\[\[toc\]\]/m, ''), {})
  const headings = []
  let title
  const used = new Set()
  for (let i=0; i<tokens.length; i++) {
    const token = tokens[i]
    if (token.type !== 'heading_open') continue
    const label = tokens[i+1].children.map(child => child.content).join('')
    if (token.tag === 'h1' && !title) {
      title = label
      tokens.splice(i,3)
      i--
      continue
    }
    const base = slug(label)
    let id = base, index = 1
    while (used.has(id)) id = base + '-' + index++
    used.add(id)
    token.attrSet('id',id)
    if (token.tag === 'h2' || token.tag === 'h3') headings.push({id,label,level:token.tag})
  }
  const html = md.renderer.render(tokens, md.options, {}).replace(
    /href="https?:\/\/www\.hujiangtao\.cn\/([^"#]+)\.html(?:#([^"]+))?"/g,
    (link, path, fragment) => {
      const url = aliases[decodeURI(path)]
      if (!url) return link
      const hash = fragment ? '#' + slug(decodeURIComponent(fragment)) : ''
      return 'href="' + url + hash + '"'
    }
  )
  return {title: title || item.title, headings, html}
}
