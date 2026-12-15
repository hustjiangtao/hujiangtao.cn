import settings from '../../site.config.mjs'

const { sites, ...shared } = settings
export { sites }

const domains = new Set()
for (const { domain, title, icp } of sites) {
  // Domain names are also used as directory names. Reject paths and duplicate outputs.
  if (typeof domain !== 'string' || domain.length > 253 || !domain.includes('.') ||
      domain.split('.').some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new Error(`请使用小写域名，不含协议、端口或路径：${domain}`)
  }
  if (domains.has(domain)) throw new Error(`站点域名重复：${domain}`)
  if (typeof title !== 'string' || !title.trim() || typeof icp !== 'string') {
    throw new Error(`请检查 ${domain} 的 title 和 icp`)
  }
  domains.add(domain)
}

export function siteConfig(domain = sites[0]?.domain) {
  const site = sites.find(item => item.domain === domain)
  if (!site) throw new Error(`未配置站点：${domain}。可用域名：${[...domains].join(', ')}`)
  return {
    ...shared,
    title: site.title,
    icp: site.icp,
    domain,
    homepage: `https://${domain}`,
    outDir: `dist/${domain}`,
  }
}

export default siteConfig(process.env.BLOG_DOMAIN)
