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

## Site configuration

Edit [site.config.mjs](./site.config.mjs) and rebuild with `pnpm build`.
Set `title` for the home heading and page titles, and `homepage` to the absolute
site root including the scheme. The contact page, canonical URLs, sitemap and
robots.txt use this address. Internal navigation remains local for preview.
Set `icp` to an empty string to hide the registration link. The footer uses
`copyrightOwner` and `copyrightYears` independently of article authors.
The end year is generated at build time. Rebuild after New Year to refresh it.
The old VuePress footer fields in `docs/README.md` are ignored.

## Development

Use Node.js 22.23.4 or newer and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm preview
```

The static site is built in `dist/`. The legacy `npm run docs:build` command uses
`docs/.vuepress/dist/` for compatibility with the deployment and backup scripts.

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
