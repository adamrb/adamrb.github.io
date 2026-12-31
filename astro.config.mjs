import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.adamrb.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
  // Pages the 2013 Octopress site had.
  redirects: {
    '/blog/archives/': '/blog/',
    '/blog/categories/sysadmin-stuff/': '/blog/',
    '/blog/categories/personal/': '/blog/',
    '/blog/categories/irex-illiad/': '/blog/',
    '/blog/categories/android/': '/blog/',
    '/blog/page/2/': '/blog/',
    '/blog/page/3/': '/blog/',
    '/blog/page/4/': '/blog/',
    '/blog/page/5/': '/blog/',
  },
});
