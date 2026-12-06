import { defineConfig, devices } from '@playwright/test';

const port = process.env.NW_PORT ?? 4799;

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}/` },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'phone',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 360, height: 740 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'npm run preview:lab',
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
  },
});
