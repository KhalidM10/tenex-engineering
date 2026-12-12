import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import headers from './integrations/headers.mjs';

export default defineConfig({
  site: 'https://tenexeng.co.ke',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never', format: 'directory', assets: 'assets' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') }), headers()],
});
