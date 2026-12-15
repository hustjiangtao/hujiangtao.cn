<p align="center">
  <a href="https://www.hujiangtao.cn/" target="_blank">
    <img width="90" src="public/bird.svg" alt="logo">
  </a>
</p>

# [www.hujiangtao.cn](https://www.hujiangtao.cn)

> Personal website built with Astro

## Introduction

This is the source code of my person website [www.hujiangtao.cn](https://www.hujiangtao.cn).

Articals about Python, SQL, Git, Linux/Unix, Mac OS, AI, Frontend and others
will be found in this website. I made it as a recording of my life,
regardless of my work, my thinking or my real life.

You' re absolutely welcome to this website at any time.

Many thanks.

## 多站点构建

在 [site.config.mjs](./site.config.mjs) 的 `sites` 数组中填写各站配置。
第一项用于默认开发和预览。其余两项使用占位配置，可以直接构建预览。
所有站点共享文章、主题、描述和版权信息。版权截止年份取构建时的年份。

| 字段 | 填写方式 |
| --- | --- |
| `title` | 首页标题、浏览器标题和应用名称 |
| `domain` | 小写域名，如 `www.hujiangtao.cn`，不含协议和路径。自动生成 HTTPS 主页地址、规范链接、站点地图和 robots.txt |
| `icp` | 备案号，留空隐藏 |
| `remote` | rclone 目标，例如 `my-s3:blog-cn` 或 `my-s3:blog-cn/www`，留空禁止同步 |

共享静态文件放在 `public/`。域名专属验证文件放在 `site-assets/<域名>/`，
仅在构建时复制到对应站点根目录，不覆盖已生成的文件。

使用 Node.js 22.23.4 或更高版本和 pnpm 12。

```sh
pnpm install --frozen-lockfile
pnpm dev                            # 开发第一个站点
pnpm build                          # 依次构建全部站点，输出至 dist/<域名>/
pnpm build www.hujiangtao.cn        # 只构建主站
pnpm preview                        # 预览主站产物
BLOG_DOMAIN=site-2.example.com pnpm preview --port 4322
pnpm test:sites                     # 全部构建后的校验
```

修改域名后原目录会保留，发布只使用当前配置中的域名。不要直接同步整个 `dist/`。
旧命令 `npm run docs:build` 仍向 `docs/.vuepress/dist/` 输出默认站点，供原部署和备份脚本使用。

## 使用 rclone 发布

先用 `rclone config` 在本机配置 S3 远端。密钥无需写入项目。
每个站点使用独占的存储桶或目录。**rclone sync 会删除目标中源目录没有的文件**，
首次发布应先使用 `--dry-run` 检查目标和删除计划。

```sh
# 单站发布，另外两个站点可以暂时保留占位配置
pnpm build www.hujiangtao.cn
pnpm sync www.hujiangtao.cn --dry-run
pnpm sync www.hujiangtao.cn

# 填好全部站点后
pnpm sync --dry-run                 # 预览现有产物的同步操作
pnpm sync                           # 只同步，不重新构建
pnpm run deploy --dry-run           # 重新构建，再模拟同步
pnpm run deploy                     # 重新构建，再同步
pnpm run deploy www.hujiangtao.cn   # 只构建并发布主站
```

请保留 `pnpm run deploy` 中的 `run`，因为 `pnpm deploy` 是 pnpm 内置的工作区命令。
该项目的 `deploy` 脚本使用 rclone，旧的又拍云脚本 `deploy_h5.sh` 不会自动执行。

发布前会检查所选站点的占位值、远端路径和构建校验记录。
缺少远端、目标重叠或产物校验失败时，中止整批同步。
若多个 rclone 别名实际指向同一个桶，请自行确保目录互不重叠。
构建记录在 `.astro/releases/` 中，若丢失或修改过页面配置、产物，请重新构建。
`sync` 只发布已有产物，修改文章后请先构建或直接使用 `pnpm run deploy`。
如果某个远端传输失败，脚本会继续尝试其他站点并最终返回非零状态，可单独重试。

## Content

Keep posts in `docs/post/<category>/` and snippets in `docs/gist/<year>/`.
Use a Markdown file with a title and an ISO date in its YAML front matter.
A date prefix in the file name controls display order and the date in the list.
The original front matter date controls dated URLs. Historical file names are
mapped in `src/lib/legacy.json`.

After building, run `CHROME=1 pnpm test:e2e` with Google Chrome installed, or
`pnpm exec playwright install chromium` and `pnpm test:e2e` for Chromium.

## Todo

More articals in the future.

## License

[MIT](https://github.com/hustjiangtao/hujiangtao.cn/blob/master/LICENSE)
