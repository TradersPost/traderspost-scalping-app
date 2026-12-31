// The built app in a browser, against the mock: a tap sends one order, and only when that was turned on.
import { test as base, expect, type Page } from '@playwright/test'

const CHART = '/?symbol=BTC-USD&asset-class=crypto&timeframe=1'

/** Fails a test when the page logs an error, as one the security policy stops. */
const test = base.extend<{ noErrors: undefined }>({
    noErrors: [
        async ({ page }, use) => {
            const errors: string[] = []
            page.on('pageerror', error => errors.push(error.message))
            page.on('console', message => {
                if (message.type() === 'error') {
                    errors.push(message.text())
                }
            })
            await use(undefined)
            expect(errors).toEqual([])
        },
        { auto: true },
    ],
})

async function signIn(page: Page, { isLive = false } = {}): Promise<void> {
    await page.goto(CHART)
    if (isLive) {
        await page.getByLabel('Also allow trading with real money').check()
    }
    await page.getByRole('button', { name: 'Sign in to TradersPost' }).click()
    await page.getByRole('link', { name: 'Allow' }).click()
    await expect(page.locator('#status')).toHaveText('Live')
}

/** Every request that changes something at the broker. */
function writesOf(page: Page): string[] {
    const writes: string[] = []
    page.on('request', request => {
        const { pathname } = new URL(request.url())
        if (request.method() !== 'GET' && /orders|positions/.test(pathname)) {
            writes.push(`${request.method()} ${pathname.split('/')[4]}`)
        }
    })

    return writes
}

const tap = (page: Page, name: string) =>
    page.getByRole('button', { name: new RegExp(`^${name}`) })
const held = (page: Page) =>
    page.getByRole('region', { name: 'Trading' }).locator('p').first()
const turnOn = (page: Page) =>
    page.getByRole('button', { name: 'Turn on one-tap trading' }).click()

async function choose(page: Page, account: RegExp): Promise<void> {
    await page.getByRole('combobox', { name: 'Account', exact: true }).click()
    await page.getByRole('option', { name: account }).click()
}

test('nothing is sent before it is turned on, and then each tap is one order', async ({
    page,
}) => {
    const writes = writesOf(page)
    await signIn(page)
    for (const name of ['Buy', 'Sell', 'Reverse', 'Flatten']) {
        await expect(tap(page, name)).toBeDisabled()
    }

    await turnOn(page)
    expect(writes).toEqual([])
    await tap(page, 'Buy').click()
    await expect(held(page)).toHaveText('Long 0.01')
    await expect(
        page
            .getByRole('region', { name: 'Trading' })
            .getByText(/^Bought 0.01 BTC-USD at/),
    ).toBeVisible()
    expect(writes).toEqual(['POST orders'])

    await tap(page, 'Flatten').click()
    await expect(held(page)).toHaveText('Flat')
    expect(writes).toEqual(['POST orders', 'DELETE positions'])
    await expect(
        page.getByRole('heading', { name: 'Last fills' }),
    ).toBeVisible()
})

test('reverses with one order where the broker takes that, and with two where not', async ({
    page,
}) => {
    const writes = writesOf(page)
    await signIn(page)
    await turnOn(page)
    await tap(page, 'Buy').click()
    await expect(held(page)).toHaveText('Long 0.01')
    await tap(page, 'Reverse').click()
    await expect(held(page)).toHaveText('Short 0.01')
    await expect(page.getByText(/^Reversed 0.01 BTC-USD at/)).toBeVisible()
    expect(writes).toEqual(['POST orders', 'DELETE positions', 'POST orders'])
    await tap(page, 'Flatten').click()
    await expect(held(page)).toHaveText('Flat')

    await page.getByRole('combobox', { name: 'Symbol' }).fill('MNQ')
    await page.getByRole('option', { name: /^MNQ/ }).first().click()
    await turnOn(page)
    writes.length = 0
    await tap(page, 'Buy').click()
    await expect(held(page)).toHaveText('Long 1')
    await tap(page, 'Reverse').click()
    await expect(held(page)).toHaveText('Short 1')
    expect(writes).toEqual(['POST orders', 'POST orders'])
    await tap(page, 'Flatten').click()
    await expect(held(page)).toHaveText('Flat')
})

test('does not offer to reverse a long position where nothing is sold short', async ({
    page,
}) => {
    await signIn(page, { isLive: true })
    await choose(page, /Coinbase/)
    await turnOn(page)
    await tap(page, 'Buy').click()
    await expect(held(page)).toHaveText(/^Long/)
    await expect(tap(page, 'Reverse')).toBeDisabled()
    await expect(page.getByText('does not sell BTC-USD short')).toBeVisible()
})

test('a double tap is one order', async ({ page }) => {
    const writes = writesOf(page)
    await signIn(page)
    await turnOn(page)
    await tap(page, 'Buy').dblclick()
    await expect(held(page)).toHaveText(/^Long/)
    await page.waitForTimeout(500)
    expect(writes).toHaveLength(1)

    await tap(page, 'Flatten').click()
    await expect(held(page)).toHaveText('Flat')
})

test('never goes over the largest position', async ({ page }) => {
    await signIn(page)
    await page.getByLabel('Largest position').fill('0.05')
    await turnOn(page)
    await page.getByRole('button', { name: '0.1', exact: true }).click()

    await expect(tap(page, 'Buy')).toBeDisabled()
    await expect(
        page.getByText('That would be more than your largest position.'),
    ).toBeVisible()
})

test('sends the exits with an entry, and leaves none behind', async ({
    page,
}) => {
    await signIn(page)
    await page.getByLabel('Stop loss, ticks').fill('90000')
    await page.getByLabel('Take profit, ticks').fill('90000')
    await turnOn(page)
    await tap(page, 'Buy').click()
    await expect(held(page)).toHaveText('Long 0.01')

    // Selling by hand would leave them at the broker.
    await expect(tap(page, 'Sell')).toBeDisabled()
    await expect(page.getByText(/would stay behind/)).toBeVisible()
    await tap(page, 'Flatten').click()
    await expect(held(page)).toHaveText('Flat')
    await expect(tap(page, 'Flatten')).toBeDisabled()
})

test('is off again for another account, and after a reload', async ({
    page,
}) => {
    await signIn(page)
    await turnOn(page)
    await expect(tap(page, 'Buy')).toBeEnabled()
    await page.reload()
    await expect(
        page.getByRole('button', { name: 'Turn on one-tap trading' }),
    ).toBeEnabled()
    await expect(tap(page, 'Buy')).toBeDisabled()

    await turnOn(page)
    await choose(page, /Coinbase/)
    await expect(tap(page, 'Buy')).toBeDisabled()
})

test('real money has to be allowed, and is marked', async ({ page }) => {
    await signIn(page)
    await choose(page, /Coinbase/)
    await expect(page.getByText('Real money', { exact: true })).toBeVisible()
    await expect(
        page.getByRole('button', { name: /^Turn on .* real money$/ }),
    ).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Allow it' })).toBeVisible()

    await page.getByRole('button', { name: 'Sign out' }).click()
    // Signing out loads the page again.
    await expect(
        page.getByRole('button', { name: 'Sign in to TradersPost' }),
    ).toBeVisible()
    await signIn(page, { isLive: true })
    await choose(page, /Coinbase/)
    await expect(
        page.getByRole('button', { name: /^Turn on .* real money$/ }),
    ).toBeEnabled()
})

test('the light theme is there again after a reload', async ({ page }) => {
    await signIn(page)
    await page.getByRole('button', { name: 'Settings' }).click()
    await page.getByRole('radio', { name: 'Light' }).check({ force: true })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('an alert waits at its price, and is there again after a reload', async ({
    page,
}) => {
    const writes = writesOf(page)
    await signIn(page)
    await expect(page.locator('#price')).toHaveText(/^[\d,.]+$/)
    const alerts = page.getByRole('button', { name: 'Alerts', exact: true })
    await alerts.click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox').fill('900000')
    await dialog.getByRole('button', { name: 'Set alert' }).click()
    await page.reload()
    await alerts.click()
    await expect(dialog).toContainText('900,000')
    expect(writes).toEqual([])
})

test('In Play, of @traderspost/indicators, is in the list and is there again after a reload', async ({
    page,
}) => {
    await signIn(page)
    await page.getByRole('button', { name: /^Indicators/ }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('searchbox').fill('In Play')
    await dialog
        .getByRole('button', { name: /In Play/ })
        .first()
        .click()
    await page.keyboard.press('Escape')
    await page.reload()
    await expect(page.locator('#status')).toHaveText('Live')
    await page.getByRole('button', { name: /^Indicators/ }).click()
    await expect(
        page
            .getByRole('dialog')
            .getByRole('button', { name: /^Remove In Play/ }),
    ).toHaveCount(1)
})

test('fits a phone, with the buttons in reach', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await signIn(page)
    await turnOn(page)
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390)
    for (const name of ['Buy', 'Sell', 'Reverse', 'Flatten']) {
        await expect(tap(page, name)).toBeInViewport({ ratio: 1 })
    }
})

// Without the check for errors in the page: the browser logs a request that failed.
base(
    'says so when the position is not known, and not that nothing is held',
    async ({ page }) => {
        await signIn(page)
        await page.route(/\/positions\?/, route =>
            route.fulfill({ status: 404 }),
        )
        await choose(page, /Alpaca Paper/)
        await expect(held(page)).toHaveText('Not known')

        await page.unroute(/\/positions\?/)
        await page.getByRole('button', { name: 'Try again' }).click()
        await expect(held(page)).toHaveText('Flat')
    },
)
