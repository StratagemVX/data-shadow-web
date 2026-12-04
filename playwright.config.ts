import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node apps/api/dist/scripts/migrate.js && node apps/api/dist/scripts/seed.js && node apps/api/dist/server.js',
      port: 3001,
      reuseExistingServer: !process.env.CI,
      env: {
        NODE_ENV: 'development',
        API_HOST: '127.0.0.1',
        API_PORT: '3001',
        CORS_ORIGIN: 'http://127.0.0.1:4173,http://localhost:4173,http://127.0.0.1:5173',
        DATABASE_URL: 'pglite://./.data/pglite-e2e',
        COOKIE_SECURE: 'false',
      },
    },
    {
      command: 'npm run preview --workspace=@datashadow/web -- --host 127.0.0.1 --port 4173',
      port: 4173,
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_API_BASE_URL: 'http://127.0.0.1:3001',
      },
    },
  ],
});
