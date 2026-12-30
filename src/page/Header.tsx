import { statusText, TIMEFRAMES } from '@traderspost/chart'
import {
    AccountMenu,
    CONNECT_PAGE,
    Pending,
    SymbolPicker,
    useStore,
} from '@traderspost/react'
import { type ReactNode, useEffect, useReducer } from 'react'
import icon from '../assets/traderspost-icon.svg'
import logo from '../assets/traderspost-logo.svg'
import { symbols } from '../traderspost/client.ts'
import { signIn } from '../traderspost/sign-in.ts'
import type { Workspace } from '../workspace.ts'
import styles from './Header.module.css'

/** Those a scalper looks at. The chart has more. */
const SHOWN = ['1', '5', '15', '60', 'D']

/** The logo, how things stand, and what is between them. */
export const Bar = ({
    children,
    status,
    kind,
}: {
    children?: ReactNode
    status: string
    kind: string
}) => (
    <header className={styles.bar}>
        <picture className={styles.brand}>
            <source media="(max-width: 1100px)" srcSet={icon} />
            <img src={logo} alt="TradersPost" />
        </picture>
        {children}
        <output id="status" className={styles.status} data-kind={kind}>
            {status}
        </output>
        <button type="button" className="link" onClick={() => signIn.end()}>
            Sign out
        </button>
    </header>
)

/** Whose chart it is, of what, and how it stands. */
export function Header({ workspace }: { workspace: Workspace }) {
    const { accounts, chart } = workspace
    const { market, quote, status } = chart
    useStore(market)
    useStore(quote, 100)
    useStore(status)
    const { account, ticker, timeframe } = market
    const [text, kind] = useStatus(() => statusText(status.link, market, quote))

    return (
        <Bar status={text} kind={kind}>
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
                <legend className="hint">Timeframe</legend>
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
        </Bar>
    )
}

/** A market opens and closes without a message. */
const LOOK_AGAIN_MS = 15_000

function useStatus<T>(read: () => T): T {
    const [, lookAgain] = useReducer((count: number) => count + 1, 0)
    useEffect(() => {
        const timer = setInterval(lookAgain, LOOK_AGAIN_MS)

        return () => clearInterval(timer)
    }, [])

    return read()
}
