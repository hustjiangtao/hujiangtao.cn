import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Validate the entire selection before the first rclone operation, including
// overlaps with sites that are not being published this time.
export function validateTargets(selected, allSites) {
  const errors = []
  for (const { domain, title, remote } of selected) {
    if (/(^|\.)example\.(com|org|net)$|\.(example|invalid)$/.test(domain) || title.includes('待填写')) {
      errors.push(`${domain} 仍使用占位域名或标题`)
    }
    if (!remote || !/^[\w][\w.-]*:[a-zA-Z0-9][a-zA-Z0-9.-]*(?:\/[^/\s:]+)*$/.test(remote) ||
        remote.split('/').some(part => part === '.' || part === '..' || part.includes('\\'))) {
      errors.push(`${domain} 请配置 remote，例如 my-s3:my-bucket/blog`)
      continue
    }
    for (const other of allSites) {
      if (other.domain === domain || !other.remote) continue
      const a = remote+'/', b = other.remote+'/'
      if (a.startsWith(b) || b.startsWith(a)) errors.push(`${domain} 与 ${other.domain} 的同步目标重叠`)
    }
  }
  if (errors.length) throw new Error(errors.join('\n'))
}

const record = site => `.astro/releases/${site.domain}.sha256`

// Keep the build receipt outside the web root. A partial or swapped directory
// must never become the source of a destructive mirror operation.
function fingerprint(site) {
  const root = site.outDir
  if (!existsSync(root) || !lstatSync(root).isDirectory()) throw new Error(`缺少构建目录 ${root}`)
  const hash = createHash('sha256').update(JSON.stringify(site))
  for (const file of readdirSync(root, { recursive: true }).sort()) {
    const path = join(root, file)
    const stat = lstatSync(path)
    if (stat.isDirectory() || file.endsWith('.DS_Store')) continue
    if (!stat.isFile()) throw new Error(`构建目录包含非普通文件：${path}`)
    hash.update(JSON.stringify([file, stat.size])).update(readFileSync(path))
  }
  return hash.digest('hex')
}

export function recordBuild(site) {
  const read = file => readFileSync(join(site.outDir, file), 'utf8')
  if (!read('index.html').includes(`rel="canonical" href="${site.homepage}/"`) ||
      !read('robots.txt').includes(`Sitemap: ${site.homepage}/sitemap.xml`) ||
      !read('sitemap.xml').includes(`<loc>${site.homepage}/</loc>`) ||
      JSON.parse(read('manifest.json')).name !== site.title ||
      !JSON.parse(read('search.json')).length) {
    throw new Error(`${site.domain} 构建内容校验失败`)
  }
  mkdirSync('.astro/releases', { recursive: true })
  writeFileSync(record(site), fingerprint(site))
}

export function verifyBuild(site) {
  if (!existsSync(record(site)) || readFileSync(record(site), 'utf8') !== fingerprint(site)) {
    throw new Error(`${site.domain} 缺少有效构建记录或产物已改变，请重新执行 pnpm build ${site.domain}`)
  }
}
