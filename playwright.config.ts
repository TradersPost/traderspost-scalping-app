import { defineConfig, devices } from '@playwright/test'

const isCI = Boolean(process.env.CI)

export default defineConfig({
    testDir: 'e2e',
    timeout: 20_000,
    // All tests share the accounts of one mock.
    workers: 1,
    forbidOnly: isCI,
    reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
    use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://127.0.0.1:8902',
        viewport: { width: 1440, height: 900 },
        // One frame of the scene behind the sign-in, as a machine without a graphics card is slow at it.
        contextOptions: { reducedMotion: 'reduce' },
        actionTimeout: 5_000,
        trace: 'retain-on-failure',
    },
    webServer: {
        command: 'node mock/start.ts --built',
        url: 'http://127.0.0.1:8902',
        // Never the app with real accounts, which has the same address.
        reuseExistingServer: false,
    },
})
