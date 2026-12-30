import { useStore } from '@traderspost/react'
import { ChartStage } from '@traderspost/react/chart'
import { useEffect } from 'react'
import { Deck } from '../deck/Deck.tsx'
import type { Workspace } from '../workspace.ts'
import { Header } from './Header.tsx'
import styles from './TradingPage.module.css'

/** The page of a customer who is signed in: the chart, and beside it all that trades. */
export function TradingPage({ workspace }: { workspace: Workspace }) {
    const { market } = workspace.chart
    useStore(market)
    const { symbol } = market.ticker
    useEffect(() => {
        document.title = `${symbol} | TradersPost`
    }, [symbol])

    return (
        <div className={styles.page}>
            <Header workspace={workspace} />
            <main>
                <ChartStage chart={workspace.chart} />
                <Deck workspace={workspace} />
            </main>
        </div>
    )
}
