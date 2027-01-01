// Everything behind the page of a customer who is signed in: the live stream, the chart, the account and the buttons that trade in it.
// It knows nothing of React. The page in `src/page` and `src/deck` draws what is in here and calls it.

import { indicators } from 'virtual:traderspost-library'
import {
    type Account,
    AccountBook,
    Capabilities,
    FillWatch,
    type LiveStream,
    Notice,
    openAccounts,
    PriceAlerts,
    Signals,
} from '@traderspost/accounts'
import { alertSignal, fillSignal } from '@traderspost/accounts/text'
import {
    addIndicators,
    type Chosen,
    followLink,
    readLink,
    TradingChart,
    writeLink,
} from '@traderspost/chart'
import { QuickTrader } from '@traderspost/orders'
import { quickText } from '@traderspost/orders/text'
import type { Scope } from '@traderspost/sdk'
import { Size } from './deck/size.ts'
import { theme } from './theme.ts'
import { symbols, traderspost } from './traderspost/client.ts'

// Before the chart is made, so that one that was on it comes back with it.
addIndicators(indicators)

/** Opens the stream, and reads the accounts and what to chart. */
export async function openWorkspace(scopes: Scope[]): Promise<Workspace> {
    const { stream, accounts } = await openAccounts(traderspost, scopes)

    const asked = { accounts, symbols, timeframe: '1' }
    const workspace = new Workspace(stream, accounts, await readLink(asked))
    // One-tap trading goes off with that, as with any other choice.
    followLink(asked, chosen => workspace.choose(chosen))

    return workspace
}

export class Workspace {
    readonly accounts: [Account, ...Account[]]
    readonly book: AccountBook
    readonly chart: TradingChart
    readonly quick: QuickTrader
    readonly size: Size
    readonly notice = new Notice()
    readonly alerts: PriceAlerts
    /** Tells what happened: an order that filled, or a price that was reached. */
    readonly signals = new Signals()
    #capabilities: Capabilities

    constructor(
        stream: LiveStream,
        accounts: [Account, ...Account[]],
        chosen: Chosen,
    ) {
        this.accounts = accounts
        this.book = new AccountBook(traderspost, stream)
        this.#capabilities = new Capabilities(traderspost, () =>
            this.book.changed(),
        )
        this.chart = new TradingChart({
            client: traderspost,
            stream,
            book: this.book,
            ...chosen,
        })
        this.quick = new QuickTrader({
            client: traderspost,
            book: this.book,
            capabilities: this.#capabilities,
            onEnd: end =>
                this.notice.say(quickText(end), end.result !== 'done'),
        })
        this.size = new Size(this.chart, this.book, this.#capabilities)
        this.alerts = new PriceAlerts(stream, {
            onReached: reached => this.signals.tell(alertSignal(reached)),
        })
        new FillWatch(this.book, (order, quantity, account) =>
            this.signals.tell(fillSignal(order, quantity, account)),
        )
        const { overlay, market } = this.chart
        // Orders are only sent with the buttons, so the chart just shows them. An alert is no order.
        overlay.connect({
            alerts: () => this.alerts.of(market.ticker),
            onAlertExit: id => this.alerts.remove(id),
        })
        this.alerts.onChange(() => overlay.draw())
        const paint = () => this.chart.setLight(theme.isLight)
        theme.onChange(paint)
        paint()
        this.#chosen()
    }

    /** The person chose something else to look at. One-tap trading is off then, as `quick` sees to. */
    choose(change: Partial<Chosen>): void {
        this.chart.choose(change)
        this.#chosen()
    }

    #chosen(): void {
        const { account, ticker } = this.chart.market
        writeLink(this.chart.market)
        this.size.follow()
        this.alerts.follow(account)
        this.notice.say('')
        if (account.id !== undefined && ticker.assetClass !== 'index') {
            this.#capabilities
                .of(account, ticker.assetClass)
                .catch(console.error)
        }
    }
}
