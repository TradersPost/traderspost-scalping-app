// @vitest-environment jsdom
import type { AccountBook, Capabilities } from '@traderspost/accounts'
import type { TradingChart } from '@traderspost/chart'
import { beforeEach, expect, test } from 'vitest'
import { Size } from '../src/deck/size.ts'

const ticker = { symbol: 'MNQH2027', assetClass: 'futures', about: '' }
const quote = { price: 21_000.25 as number | null, minMove: '0.25' }
const market = { account: { key: 'one' }, ticker }
const sizeOf = (bracketOrdersEnabled = true) => {
    const size = new Size(
        { market, quote } as unknown as TradingChart,
        { positions: new Map() } as unknown as AccountBook,
        {
            known: () => ({ bracketOrdersEnabled }),
        } as unknown as Capabilities,
    )
    size.follow()

    return size
}
const LONG = { side: 'long' } as Parameters<Size['exits']>[1]

beforeEach(() => {
    localStorage.clear()
    quote.price = 21_000.25
})

test('the exits are ticks from the price, and only for what opens or adds', () => {
    const size = sizeOf()
    expect(size.exits('buy', undefined)).toEqual({})
    size.set({ loss: '8', profit: '16' })

    const exits = {
        takeProfit: { limitPrice: '21004.25' },
        stopLoss: { stopPrice: '20998.25' },
    }
    expect(size.exits('buy', undefined)).toEqual(exits)
    expect(size.exits('buy', LONG)).toEqual(exits)
    expect(size.exits('sell', LONG)).toEqual({})
    expect(sizeOf(false).exits('buy', undefined)).toEqual({})
})

test('an entry waits for the price its exits are counted from', () => {
    const size = sizeOf()
    quote.price = null
    expect(size.isWithoutPrice('buy', undefined)).toBe(false)
    size.set({ loss: '8' })
    expect(size.isWithoutPrice('buy', undefined)).toBe(true)
    expect(size.isWithoutPrice('sell', LONG)).toBe(false)
})

test('keeps what was typed, and survives what is no longer valid', () => {
    sizeOf().set({ quantity: '3' })
    expect(sizeOf().fields).toMatchObject({ quantity: '3', max: '5' })

    localStorage.setItem('size one futures', '{"quantity":7,"max":')
    expect(sizeOf().fields.quantity).toBe('1')
})
