import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { siteConfig, sites } from '../src/lib/config.mjs'
import { recordBuild, validateTargets, verifyBuild } from './release.mjs'

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${command} 退出：${result.signal ?? result.status}`)
}

function main() {
  const [action, ...args] = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  const domains = args.filter(arg => arg !== '--dry-run' && arg !== '--')
  if (!['build', 'sync', 'deploy'].includes(action) || domains.length > 1 || (action === 'build' && dryRun)) {
    throw new Error('用法：pnpm build [域名] 或 pnpm run <sync|deploy> [域名] [--dry-run]')
  }

  const selected = domains.length ? sites.filter(site => site.domain === domains[0]) : sites
  if (!selected.length) throw new Error(`未知站点：${domains[0]}`)
  if (action !== 'build') validateTargets(selected, sites)

  if (action !== 'sync') {
    const cli = fileURLToPath(new URL('./bin/astro.mjs', import.meta.resolve('astro/package.json')))
    for (const { domain } of selected) {
      console.log(`\n构建 ${domain}`)
      run(process.execPath, [cli, 'build'], { ...process.env, BLOG_DOMAIN: domain })
      recordBuild(siteConfig(domain))
    }
    console.log('构建完成：', selected.map(s => siteConfig(s.domain).outDir).join(', '))
  }

  if (action === 'build') return
  for (const { domain } of selected) verifyBuild(siteConfig(domain))

  for (const { domain, remote } of selected) {
    const { outDir } = siteConfig(domain)
    console.log(`\n${dryRun ? '模拟同步' : '同步'} ${outDir}/ → ${remote}`)
    try {
      run('rclone', ['sync', outDir+'/', remote, '--delete-after', '--exclude', '.DS_Store',
        '--progress', ...(dryRun ? ['--dry-run'] : [])])
      console.log(`${domain} 完成`)
    } catch (error) {
      console.error(`${domain} 同步失败：${error.message}`)
      process.exitCode = 1
    }
  }
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
