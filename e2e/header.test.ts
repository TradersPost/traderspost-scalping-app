// The header in a window that is not wide: what stands beside each other, and that nothing is wrapped by itself.
import { expect, test } from '@playwright/test'

test('is one row in a window of a normal size, also with real money', async ({
    page,
}) => {
    await page.goto('/?symbol=BTC-USD&asset-class=crypto&timeframe=1')
    await page.getByRole('button', { name: 'Sign in to TradersPost' }).click()
    await page.getByRole('link', { name: 'Allow' }).click()
    await page.getByRole('combobox', { name: 'Account', exact: true }).click()
    await page.getByRole('option', { name: /Coinbase/ }).click()
    await expect(page.getByText('Real money', { exact: true })).toBeVisible()

    const header = page.getByRole('banner')
    for (const width of [1440, 1300, 1154, 1100, 961]) {
        await page.setViewportSize({ width, height: 800 })
        const tops = await header
            .locator(':scope > :visible')
            .evaluateAll(all =>
                all.map(one => {
                    const { top, height } = one.getBoundingClientRect()

                    return Math.round(top + height / 2)
                }),
            )
        expect(
            Math.max(...tops) - Math.min(...tops),
            `${width} px`,
        ).toBeLessThan(6)
        await expect(
            header.getByRole('button', { name: 'Sign out' }),
        ).toBeInViewport({ ratio: 1 })
    }
})
