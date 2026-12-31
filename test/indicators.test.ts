import { getNativeIndicator } from '@luxalgo/vela/plugin'
import { expect, test, vi } from 'vitest'

test('the chart has the indicators of @traderspost/indicators, and asks for nothing until one is shown', async () => {
    const asked = vi.fn()
    vi.stubGlobal('fetch', asked)
    const { indicators } = await import('../src/indicators.ts')

    expect(
        indicators.types.map(type => getNativeIndicator(type)?.title),
    ).toEqual([
        'Expected move',
        'Expected move, VIX',
        'Expected move, VXN',
        'VIX term structure',
        'In Play',
    ])
    // The chart lists every indicator of Vela but its own, whose names start with `traderspost-`.
    expect(indicators.types.some(type => type.startsWith('traderspost-'))).toBe(
        false,
    )
    expect(asked).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
})
