import { defineConfig, devices } from '@playwright/test';

/** Runs against the built site (npm run build) served like production hosting by tools/serve.py. */
const PORT = 4173;
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' } },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    // optional: point at an already-installed Chromium instead of Playwright's download
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  webServer: [
    { command: `python3 tools/serve.py dist ${PORT}`, url: `http://127.0.0.1:${PORT}/`, reuseExistingServer: !process.env.CI },
    // a build with the server-side quote form switched on (npm run build:api-test), for tests/api-form.spec.ts
    { command: 'python3 tools/serve.py dist-api 4175', url: 'http://127.0.0.1:4175/', reuseExistingServer: !process.env.CI },
  ],
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
  ],
});
