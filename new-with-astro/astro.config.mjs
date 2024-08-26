import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import remarkToc from 'remark-toc';

// https://astro.build/config
export default defineConfig({
    markdown: {
        // syntaxHighlight: false,
        // shikiConfig: { theme: 'github-light' },
        remarkPlugins: [[remarkToc, { heading: '目录' }]],
    },
    integrations: [
        mdx({
            syntaxHighlight: 'shiki',
            shikiConfig: { theme: 'github-dark' },
            // remarkPlugins: [remarkMath],
            // rehypePlugins: [rehypeKatex],
        }),
        react(),
        tailwind(),
    ],
    // build: {
    //     inlineStylesheets: 'always',
    // },
});
