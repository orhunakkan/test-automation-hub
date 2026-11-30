import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL ?? 'https://dev.agenticlibrary.app',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile-.*\.spec\.ts/, dependencies: ['setup'] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /mobile-.*\.spec\.ts/, dependencies: ['setup'] },
    { name: 'chromium-pixel-10-pro', use: { ...devices['Pixel 10 Pro'] }, testMatch: /mobile-portrait\.spec\.ts/, dependencies: ['setup'] },
    { name: 'chromium-galaxy-tab-s9', use: { ...devices['Galaxy Tab S9'] }, testMatch: /mobile-portrait\.spec\.ts/, dependencies: ['setup'] },
    { name: 'chromium-galaxy-tab-s9-landscape', use: { ...devices['Galaxy Tab S9 landscape'] }, testMatch: /mobile-landscape\.spec\.ts/ },
  ],
});
