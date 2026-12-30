import {
    amountText,
    priceOrNone,
    profitText,
    signedText,
    wayOf,
} from '@traderspost/accounts/text'
import { Pending, useStore } from '@traderspost/react'
import type { Workspace } from '../workspace.ts'
import styles from './PositionCard.module.css'

/** What is held of the charted symbol and what it makes, large enough to see while looking at the chart. */
export function PositionCard({ workspace }: { workspace: Workspace }) {
    const { book, chart } = workspace
    useStore(book, 100)
    useStore(chart.market)
    const { symbol, assetClass } = chart.market.ticker
    const position = [...book.positions.values()].find(
        one => one.symbol === symbol && one.assetClass === assetClass,
    )
    const isLoading = book.read === 'loading' && book.hasAccount
    // Then nothing is known of the account: that is not the same as holding nothing.
    const isUnknown = book.read === 'failed' && position === undefined
    const profit = position === undefined ? null : book.profitOf(position)
    const { balance } = book
    const worth = balance.now

    return (
        <div className={styles.card}>
            <h2 className="tp-hint">Position</h2>
            <p className={styles.size} data-side={position?.side}>
                {isLoading ? (
                    <Pending width="5ch" />
                ) : isUnknown ? (
                    'Not known'
                ) : position === undefined ? (
                    'Flat'
                ) : (
                    `${position.side === 'long' ? 'Long' : 'Short'} ${amountText(position.quantity)}`
                )}
            </p>
            <p className={styles.profit} data-way={wayOf(profit)}>
                <span className="tp-hint">Open profit </span>
                {position === undefined ? '' : profitText(profit)}
            </p>
            {isUnknown ? (
                <p className={styles.about} role="alert">
                    Your account could not be read.{' '}
                    <button
                        type="button"
                        className="tp-link"
                        onClick={() => book.load()}
                    >
                        Try again
                    </button>
                </p>
            ) : (
                <p className={styles.about}>
                    {position === undefined
                        ? `Nothing in ${symbol}`
                        : `${symbol} at ${priceOrNone(position.averageEntryPrice)}`}
                </p>
            )}
            <dl className={styles.sums}>
                <div>
                    <dt>Equity</dt>
                    <dd>
                        {worth === null ? (
                            balance.state === 'loading' && book.hasAccount ? (
                                <Pending width="8ch" />
                            ) : (
                                'Not known'
                            )
                        ) : (
                            signedText(worth.value)
                        )}
                    </dd>
                </div>
                <div>
                    <dt>Today</dt>
                    <dd data-way={wayOf(worth?.day)}>
                        {worth === null && balance.state === 'loading' ? (
                            <Pending width="6ch" />
                        ) : (
                            profitText(worth?.day ?? null) || 'Not known'
                        )}
                    </dd>
                </div>
            </dl>
        </div>
    )
}
