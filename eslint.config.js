import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'preview/', 'node_modules/', '.astro/', 'legacy/', 'playwright-report/', 'test-results/', '.lighthouseci/'] },
  js.configs.recommended,
  {
    // browser scripts share one global scope: site.js defines helpers that home.js uses
    files: ['public/js/**/*.js', 'src/scripts/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, RM: 'writable', TENEX: 'readonly', $: 'writable', $$: 'writable', root: 'writable', foot: 'writable', cur: 'writable', sweep: 'writable', shut: 'writable', open: 'writable' } },
    rules: { 'no-unused-vars': 'off', 'no-empty': ['error', { allowEmptyCatch: true }], 'no-redeclare': 'off' },
  },
  { files: ['integrations/**/*.mjs', '*.js', '*.mjs'], languageOptions: { globals: globals.node } },
];
