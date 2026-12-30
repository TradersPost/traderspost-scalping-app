import {
    amountText,
    momentText,
    priceOrNone,
    wayOfSide,
} from '@traderspost/accounts/text'
import { useStore } from '@traderspost/react'
import type { Workspace } from '../workspace.ts'
import styles from './Fills.module.css'

const SHOWN = 8

/** The last fills in the charted symbol. */
export function Fills({ workspace }: { workspace: Workspace }) {
    const { book, chart } = workspace
    useStore(book, 250)
    useStore(chart.market)
    const { symbol, assetClass } = chart.market.ticker
    const fills = book
        .newestFirst(
            order =>
                order.symbol === symbol &&
                order.assetClass === assetClass &&
                order.averageFillPrice !== null &&
                order.filledAt !== null,
        )
        .slice(0, SHOWN)

    return (
        fills.length > 0 && (
            <section className={styles.fills}>
                <h2>Last fills</h2>
                <ol>
                    {fills.map(order => (
                        <li key={order.id}>
                            <time
                                dateTime={order.filledAt?.toISOString()}
                                title={
                                    order.filledAt === null
                                        ? undefined
                                        : momentText(order.filledAt)
                                }
                            >
                                {order.filledAt?.toLocaleTimeString()}
                            </time>
                            <span data-way={wayOfSide(order.side)}>
                                {order.side === 'buy' ? 'Bought' : 'Sold'}{' '}
                                {amountText(order.filledQuantity)}
                            </span>
                            <span>{priceOrNone(order.averageFillPrice)}</span>
                        </li>
                    ))}
                </ol>
            </section>
        )
    )
}
