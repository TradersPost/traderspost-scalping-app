import type { Problem } from '@traderspost/chart'
import { useStore } from '@traderspost/react'
import { useEffect } from 'react'
import { ProblemText, Stage } from '../chart/Stage.tsx'
import { Deck } from '../deck/Deck.tsx'
import type { Workspace } from '../workspace.ts'
import { Bar, Header } from './Header.tsx'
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
                <Stage chart={workspace.chart} />
                <Deck workspace={workspace} />
            </main>
        </div>
    )
}

/** The page before the accounts are read, or with why they could not be. */
export const WaitingPage = ({ problem }: { problem: Problem | null }) => (
    <div className={styles.page}>
        <Bar
            {...(problem === null
                ? { status: 'Connecting', kind: 'wait' }
                : { status: 'No data', kind: '' })}
        />
        <main>
            {problem !== null && (
                <ProblemText
                    problem={problem}
                    onRetry={() => location.reload()}
                />
            )}
        </main>
    </div>
)
