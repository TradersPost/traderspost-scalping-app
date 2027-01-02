import { TIMEFRAMES } from '@traderspost/chart'
import {
    AccountMenu,
    CONNECT_PAGE,
    Pending,
    Segments,
    SettingsButton,
    SymbolPicker,
    TopBar,
    useStore,
} from '@traderspost/react'
import { useChartStatus } from '@traderspost/react/chart'
import { Badge } from '@traderspost/ui/badge'
import { theme } from '../theme.ts'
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
        <TopBar
            status={text}
            kind={kind}
            end={<SettingsButton theme={theme} signals={workspace.signals} />}
            onSignOut={() => signIn.end()}
        >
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
            <Segments
                label="Timeframe"
                name="timeframe"
                className={styles.timeframes ?? ''}
                value={timeframe}
                options={SHOWN.map(value => [value, TIMEFRAMES[value]])}
                onChoose={value => workspace.choose({ timeframe: value })}
            />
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
                    <Badge className={styles.real}>Real money</Badge>
                )}
            </div>
        </TopBar>
    )
}
