import { defineConfig, devices } from '@playwright/test';

// End-to-end config. Boots the dev server, runs specs from ./e2e.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/packages',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
