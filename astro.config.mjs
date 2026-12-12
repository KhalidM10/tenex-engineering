import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tenexeng.co.ke',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
});
