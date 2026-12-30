// What is charted, in the address of the page: a chart can be linked, bookmarked and reloaded. Without a link it is that of the last visit.

import type { Account, Instrument } from '@traderspost/accounts'
import { type Chosen, TIMEFRAMES } from '@traderspost/chart'
import type { TickerAssetClass } from '@traderspost/sdk'
import { symbols } from '../traderspost/client.ts'

const LAST_CHART = 'last-chart'

/** What the link asks for, as far as the customer has it. */
export async function readLink(
    accounts: [Account, ...Account[]],
): Promise<Chosen> {
    const asked = new URLSearchParams(
        location.search || (localStorage.getItem(LAST_CHART) ?? ''),
    )
    const account =
        accounts.find(({ key }) => key === asked.get('account')) ?? accounts[0]
    const timeframe = asked.get('timeframe') ?? ''

    return {
        account,
        ticker: await tickerOf(
            account,
            asked.get('symbol')?.trim().toUpperCase() ?? '',
            asked.get('asset-class') as TickerAssetClass | null,
        ),
        timeframe: timeframe in TIMEFRAMES ? timeframe : '1',
        isExtended: false,
    }
}

/** What to chart: what was asked for, or else the first thing the account can show. */
async function tickerOf(
    account: Account,
    symbol: string,
    assetClass: TickerAssetClass | null,
): Promise<Instrument> {
    const known = symbol === '' ? [] : await symbols.find(symbol, account)
    const exact = known.find(
        row =>
            row.symbol === symbol &&
            (assetClass === null || row.assetClass === assetClass),
    )
    if (exact !== undefined) {
        return exact
    }
    if (symbol !== '' && assetClass !== null) {
        return { symbol, assetClass, about: '' }
    }
    const first = known[0] ?? (await symbols.find('', account))[0]
    if (first === undefined) {
        throw new Error('This account has no symbols to chart.')
    }

    return first
}

export function writeLink({ account, ticker, timeframe }: Chosen): void {
    const link = new URLSearchParams({
        account: account.key,
        symbol: ticker.symbol,
        'asset-class': ticker.assetClass,
        timeframe,
    }).toString()
    history.replaceState(null, '', `?${link}`)
    localStorage.setItem(LAST_CHART, link)
}
