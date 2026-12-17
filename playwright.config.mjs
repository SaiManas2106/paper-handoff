import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.pw.mjs',
  workers: 1,
  use: {
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
  },
})
