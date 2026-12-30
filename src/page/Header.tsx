import { TIMEFRAMES } from '@traderspost/chart'
import {
    AccountMenu,
    CONNECT_PAGE,
    Pending,
    SymbolPicker,
    TopBar,
    useStore,
} from '@traderspost/react'
import { useChartStatus } from '@traderspost/react/chart'
import { symbols } from '../traderspost/client.ts'
import { signIn } from '../traderspost/sign-in.ts'
import type { Workspace } from '../workspace.ts'
import styles from './Header.module.css'

/** Those a scalper looks at. The chart has more. */
const SHOWN = ['1', '5', '15', '60', 'D']

/** Whose chart it is, of what, and how it stands. */
export function Header({ workspace }: { workspace: Workspace }) {
    const { accounts, chart } = workspace
    const { market, quote } = chart
    useStore(market)
    useStore(quote, 100)
    const { account, ticker, timeframe } = market
    const [text, kind] = useChartStatus(chart)

    return (
        <TopBar status={text} kind={kind} onSignOut={() => signIn.end()}>
            <SymbolPicker
                account={account}
                symbol={ticker.symbol}
                find={(typed, one) => symbols.find(typed, one)}
                onPick={picked => workspace.choose({ ticker: picked })}
            />
            <div className={styles.quote}>
                <span id="price" className={styles.price}>
                    {quote.text?.price ??
                        (quote.isLoading ? <Pending width="6ch" /> : '')}
                </span>
                <span className={styles.change} data-way={quote.text?.way}>
                    {quote.text?.change}
                </span>
            </div>
            <fieldset className={styles.timeframes}>
                <legend className="tp-hint">Timeframe</legend>
                {SHOWN.map(value => (
                    <label key={value}>
                        <input
                            type="radio"
                            name="timeframe"
                            value={value}
                            checked={value === timeframe}
                            onChange={() =>
                                workspace.choose({ timeframe: value })
                            }
                        />
                        {TIMEFRAMES[value]}
                    </label>
                ))}
            </fieldset>
            <div className={styles.whose}>
                {account.id === undefined ? (
                    <a
                        className={styles.connect}
                        href={CONNECT_PAGE}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Connect a broker to trade
                    </a>
                ) : (
                    <AccountMenu
                        accounts={accounts}
                        chosen={account}
                        onChoose={one => workspace.choose({ account: one })}
                    />
                )}
                {account.mode === 'live' && account.id !== undefined && (
                    <span className={styles.real}>Real money</span>
                )}
            </div>
        </TopBar>
    )
}
