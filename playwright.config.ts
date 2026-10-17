import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests/e2e', workers:1, timeout:60000, expect:{timeout:15000}, use: { baseURL: process.env.TEST_BASE_URL || 'http://localhost:3000', trace:'off',video:'off' }, reporter: [['list'], ['html', { open: 'never' }]] });
