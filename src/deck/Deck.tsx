import { PositionCard, useStore } from '@traderspost/react'
import { TapButtons, TapSwitch } from '@traderspost/react/orders'
import { goToSignIn } from '../traderspost/sign-in.ts'
import type { Workspace } from '../workspace.ts'
import styles from './Deck.module.css'
import { Fills } from './Fills.tsx'
import { SizeFields } from './SizeFields.tsx'

/** Everything that trades, beside the chart: what is held, how much a tap trades, and the buttons. */
export function Deck({ workspace }: { workspace: Workspace }) {
    const { notice, book, quick, size, chart } = workspace
    useStore(notice)
    useStore(size)
    useStore(book, 250)
    useStore(chart.market)
    useStore(chart.quote, 250)
    const { account, ticker } = chart.market
    const { quantity, max } = size.fields

    return (
        <section className={styles.deck} aria-label="Trading">
            <PositionCard book={book} instrument={ticker} />
            <SizeFields workspace={workspace} />
            <TapButtons
                quick={quick}
                account={account}
                instrument={ticker}
                quantity={quantity}
                exitsOf={side => size.exits(side, quick.position)}
                whyNot={action =>
                    (action === 'buy' || action === 'sell') &&
                    size.isWithoutPrice(action, quick.position)
                        ? 'The exits need a price, and there is none yet.'
                        : ''
                }
            />
            <p
                className={styles.notice}
                role="status"
                data-bad={notice.isBad || undefined}
            >
                {notice.text}
            </p>
            {book.hasAccount && (
                <TapSwitch
                    quick={quick}
                    account={account}
                    instrument={ticker}
                    max={max}
                    onMax={text => size.set({ max: text })}
                    onArm={() => notice.say('')}
                    onAllow={() =>
                        goToSignIn(account.mode === 'live').catch(
                            (error: unknown) => {
                                console.error(error)
                                notice.say(
                                    'TradersPost could not be reached. Try again.',
                                    true,
                                )
                            },
                        )
                    }
                />
            )}
            <Fills workspace={workspace} />
        </section>
    )
}
