import { AlertDialog, Button, SignalToasts, useStore } from '@traderspost/react'
import { ChartStage, ChartToolbar } from '@traderspost/react/chart'
import { useEffect, useState } from 'react'
import { Deck } from '../deck/Deck.tsx'
import { symbols } from '../traderspost/client.ts'
import type { Workspace } from '../workspace.ts'
import { Header } from './Header.tsx'
import styles from './TradingPage.module.css'

/** The page of a customer who is signed in: the chart, and beside it all that trades. */
export function TradingPage({ workspace }: { workspace: Workspace }) {
    const { chart, alerts, signals } = workspace
    const { market, quote } = chart
    useStore(market)
    const [isAlerting, setAlerting] = useState(false)
    const { symbol } = market.ticker
    useEffect(() => {
        document.title = `${symbol} | TradersPost`
    }, [symbol])

    return (
        <div className={styles.page}>
            <Header workspace={workspace} />
            <main>
                <ChartStage
                    chart={chart}
                    toolbar={
                        <ChartToolbar
                            chart={chart}
                            find={(typed, one) => symbols.find(typed, one)}
                        >
                            <Button
                                look="bare"
                                size="none"
                                className={styles.tool ?? ''}
                                aria-haspopup="dialog"
                                onClick={() => setAlerting(true)}
                            >
                                Alerts
                            </Button>
                        </ChartToolbar>
                    }
                />
                <Deck workspace={workspace} />
            </main>
            {isAlerting && (
                <AlertDialog
                    alerts={alerts}
                    instrument={market.ticker}
                    price={quote.price}
                    onClose={() => setAlerting(false)}
                />
            )}
            <SignalToasts signals={signals} />
        </div>
    )
}
