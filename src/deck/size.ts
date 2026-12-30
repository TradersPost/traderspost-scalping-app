// How much a tap trades, the largest position, and the exits that go with an entry. Kept for each account and kind of symbol,
// in this browser or where `setStorage` says.
// Whether one-tap trading is on is never kept: the person turns it on each time.

import {
    type AccountBook,
    type Capabilities,
    type HeldPosition,
    readStored,
    Store,
    writeStored,
} from '@traderspost/accounts'
import { minMoveOf, type TradingChart } from '@traderspost/chart'
import { exitsAt, extrasOf } from '@traderspost/orders'
import type {
    CreateOrderInput,
    OrderSide,
    TickerAssetClass,
} from '@traderspost/sdk'

/** What is typed, as text. The exits are in ticks, and empty for none. */
export interface Fields {
    quantity: string
    max: string
    profit: string
    loss: string
}

const START: Fields = { quantity: '1', max: '5', profit: '', loss: '' }
/** The sizes one tap away. */
const SIZES: Partial<Record<TickerAssetClass, string[]>> = {
    us_equity: ['1', '10', '50', '100', '500'],
    crypto: ['0.01', '0.05', '0.1', '0.5', '1'],
    forex: ['1000', '5000', '10000', '50000', '100000'],
}
const FEW = ['1', '2', '3', '5', '10']
const STARTS: Partial<Record<TickerAssetClass, Partial<Fields>>> = {
    us_equity: { quantity: '10', max: '100' },
    crypto: { quantity: '0.01', max: '0.1' },
    forex: { quantity: '1000', max: '10000' },
}

/** The number in a field, or 0 while there is none above it. */
export const numberIn = (text: string): number => Math.max(0, Number(text)) || 0

export class Size extends Store {
    fields: Fields = START
    #chart: TradingChart
    #book: AccountBook
    #capabilities: Capabilities

    constructor(
        chart: TradingChart,
        book: AccountBook,
        capabilities: Capabilities,
    ) {
        super()
        this.#chart = chart
        this.#book = book
        this.#capabilities = capabilities
    }

    get #key(): string {
        const { account, ticker } = this.#chart.market

        return `size ${account.key} ${ticker.assetClass}`
    }

    /** Takes what was last used for what is charted now. */
    follow(): void {
        const { assetClass } = this.#chart.market.ticker
        this.fields = {
            ...START,
            ...STARTS[assetClass],
            ...readKept(this.#key),
        }
        this.changed()
    }

    set(change: Partial<Fields>): void {
        this.fields = { ...this.fields, ...change }
        writeStored(this.#key, this.fields)
        this.changed()
    }

    get presets(): string[] {
        return SIZES[this.#chart.market.ticker.assetClass] ?? FEW
    }

    /** Whether the broker takes a take profit and a stop loss with an order. */
    get hasExits(): boolean {
        const { account, ticker } = this.#chart.market

        return extrasOf(
            this.#capabilities.known(account, ticker.assetClass),
            ticker,
        ).hasExits
    }

    /** The step of the prices. */
    get tick(): number {
        const { market, quote } = this.#chart

        return minMoveOf(market, quote, this.#book, {
            symbol: market.ticker.symbol,
            assetClass: market.ticker.assetClass,
            limitPrice: null,
            stopPrice: null,
        })
    }

    /** Whether exits were asked for, and the price they are counted from is not known. An entry without its stop loss is not what was meant. */
    isWithoutPrice(side: OrderSide, held: HeldPosition | undefined): boolean {
        return this.#wantsExits(side, held) && this.#chart.quote.price === null
    }

    #wantsExits(side: OrderSide, held: HeldPosition | undefined): boolean {
        const isAgainst =
            held !== undefined && (held.side === 'long') === (side === 'sell')

        // They are for what is opened or added, not for what gets out.
        return (
            this.hasExits &&
            !isAgainst &&
            numberIn(this.fields.profit) + numberIn(this.fields.loss) > 0
        )
    }

    /** The exits of an entry at the price of now. */
    exits(
        side: OrderSide,
        held: HeldPosition | undefined,
    ): Pick<CreateOrderInput, 'takeProfit' | 'stopLoss'> {
        const { price } = this.#chart.quote
        if (price === null || !this.#wantsExits(side, held)) {
            return {}
        }

        return exitsAt(side, price, this.tick, {
            profit: Math.round(numberIn(this.fields.profit)),
            loss: Math.round(numberIn(this.fields.loss)),
        })
    }
}

/** What is kept can be of an older version, or changed by hand. */
function readKept(key: string): Partial<Fields> {
    const kept = readStored(key)
    if (typeof kept !== 'object' || kept === null) {
        return {}
    }

    return Object.fromEntries(
        Object.entries(kept).filter(
            ([name, value]) => name in START && typeof value === 'string',
        ),
    )
}
