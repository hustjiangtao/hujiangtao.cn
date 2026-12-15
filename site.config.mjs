// 第一项是默认开发和预览站点。domain 只填域名，自动使用 HTTPS。
// remote 填 rclone 的「远端名:存储桶名」或「远端名:存储桶名/专属目录」。
// 留空允许构建，但禁止同步。访问密钥只放在 rclone 中。
export default {
  description: '规则之内，无不可走之路',
  copyrightOwner: 'Jiangtao',
  copyrightYears: `2016-${new Date().getFullYear()}`,

  sites: [
    {
      title: '1037号菜鸟',
      domain: 'www.hujiangtao.cn',
      icp: '沪ICP备18023305号-1',
      remote: '',
    },
    {
      title: '站点二（待填写）',
      domain: 'site-2.example.com',
      icp: '', // 留空隐藏备案链接
      remote: '',
    },
    {
      title: '站点三（待填写）',
      domain: 'site-3.example.com',
      icp: '',
      remote: '',
    },
  ],
}
