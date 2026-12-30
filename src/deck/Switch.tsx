import { notQuickText } from '@traderspost/orders/text'
import { useStore } from '@traderspost/react'
import { goToSignIn } from '../traderspost/sign-in.ts'
import type { Workspace } from '../workspace.ts'
import styles from './Switch.module.css'
import { numberIn } from './size.ts'

/** Turns one-tap trading on, after it says what that means, and off. This is the only question before an order. */
export function Switch({ workspace }: { workspace: Workspace }) {
    const { quick, size, chart, book, notice } = workspace
    useStore(quick, 50)
    useStore(size)
    useStore(chart.market)
    useStore(book, 250)
    const { account, ticker } = chart.market
    const isLive = account.mode === 'live'
    const max = numberIn(size.fields.max)
    const why = quick.whyNotFor(ticker)
    if (!book.hasAccount) {
        return null
    }
    if (quick.armed !== null && !quick.isUnclear) {
        return (
            <div className={styles.on} data-live={isLive || undefined}>
                <p>
                    <strong>One-tap trading is on</strong>
                    {isLive ? ' with real money' : ''}. At most{' '}
                    {quick.armed.max.toLocaleString()} {ticker.symbol}, long or
                    short.
                </p>
                <button type="button" onClick={() => quick.disarm()}>
                    Turn off
                </button>
            </div>
        )
    }

    return (
        <form
            className={styles.off}
            aria-label="One-tap trading"
            onSubmit={event => {
                event.preventDefault()
                quick.arm(ticker, max)
                notice.say('')
            }}
        >
            <p>
                {quick.isUnclear
                    ? 'An order got no answer, so the broker may have it. Check your position and orders before you turn one-tap trading on again.'
                    : 'Each tap sends a market order at once. Nothing asks you again.'}
            </p>
            <label>
                Largest position
                <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={size.fields.max}
                    onChange={({ target }) =>
                        size.set({ max: target.value.trim() })
                    }
                />
            </label>
            <button
                type="submit"
                data-live={isLive || undefined}
                disabled={why !== null || max === 0}
            >
                {isLive
                    ? 'Turn on one-tap trading with real money'
                    : 'Turn on one-tap trading'}
            </button>
            <p className={styles.why}>
                {notQuickText(why, account, ticker.symbol)}{' '}
                {why === 'not-allowed' && (
                    <button
                        type="button"
                        className="tp-link"
                        onClick={() =>
                            goToSignIn(isLive).catch((error: unknown) => {
                                console.error(error)
                                notice.say(
                                    'TradersPost could not be reached. Try again.',
                                    true,
                                )
                            })
                        }
                    >
                        Allow it
                    </button>
                )}
            </p>
        </form>
    )
}
