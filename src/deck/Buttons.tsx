import type { QuickAction } from '@traderspost/orders'
import { notQuickText } from '@traderspost/orders/text'
import { useStore } from '@traderspost/react'
import type { OrderSide } from '@traderspost/sdk'
import type { Workspace } from '../workspace.ts'
import styles from './Buttons.module.css'

/** The four buttons. Each sends at once while one-tap trading is on, and says why it does nothing otherwise. */
export function Buttons({ workspace }: { workspace: Workspace }) {
    const { quick, size, chart, book } = workspace
    useStore(quick, 50)
    useStore(size)
    useStore(chart.market)
    useStore(chart.quote, 250)
    const { quantity } = size.fields
    const { account, ticker } = chart.market
    const { position, now } = quick
    const whyNot = (action: QuickAction): string => {
        const why = notQuickText(
            quick.whyNot(action, quantity),
            account,
            ticker.symbol,
        )

        return why === '' &&
            (action === 'buy' || action === 'sell') &&
            size.isWithoutPrice(action, position)
            ? 'The exits need a price, and there is none yet.'
            : why
    }
    const enter = (side: OrderSide) => {
        // Drawn a moment ago: what counts is now.
        if (whyNot(side) === '') {
            quick.enter(side, quantity, size.exits(side, quick.position))
        }
    }
    const reasons = {
        buy: whyNot('buy'),
        sell: whyNot('sell'),
        reverse: whyNot('reverse'),
        flatten: whyNot('flatten'),
    }
    const isOn = quick.armed !== null
    // A disabled button has no tooltip on a phone, so why is written below.
    const about = (label: string, why: string) =>
        why === '' ? '' : `${label}: ${why}`
    const said = [
        ...(reasons.buy === reasons.sell
            ? [reasons.buy]
            : [about('Buy', reasons.buy), about('Sell', reasons.sell)]),
        position === undefined || reasons.reverse === reasons.buy
            ? ''
            : reasons.reverse,
    ].filter(Boolean)
    const button = (
        action: QuickAction,
        label: string,
        about: string,
        run: () => void,
    ) => (
        <button
            type="button"
            className={styles[action]}
            disabled={reasons[action] !== ''}
            title={reasons[action]}
            data-busy={
                (action === 'flatten'
                    ? quick.isFlattening
                    : now?.action === action) || undefined
            }
            onClick={run}
        >
            <strong>{label}</strong>
            <span>{about}</span>
        </button>
    )
    const busy = now?.step === 'filling' ? 'Waiting for the fill' : 'Sending'
    const aboutOf = (action: QuickAction, text: string) =>
        now?.action === action ? busy : text

    return (
        <div className={styles.buttons} data-off={!isOn || undefined}>
            {button(
                'buy',
                'Buy',
                aboutOf('buy', `${quick.sizeOf('buy', quantity)} at market`),
                () => enter('buy'),
            )}
            {button(
                'sell',
                'Sell',
                aboutOf('sell', `${quick.sizeOf('sell', quantity)} at market`),
                () => enter('sell'),
            )}
            {button(
                'reverse',
                'Reverse',
                aboutOf(
                    'reverse',
                    position === undefined
                        ? 'Nothing held'
                        : `To ${position.side === 'long' ? 'short' : 'long'} ${Number(position.quantity)}`,
                ),
                () => quick.reverse(),
            )}
            {button(
                'flatten',
                'Flatten',
                quick.isFlattening ? 'Getting out' : 'Cancel orders and close',
                () => quick.flatten(),
            )}
            <p className={styles.why}>
                {isOn && book.hasAccount && now === null && !quick.isFlattening
                    ? said.join(' ')
                    : ''}
            </p>
        </div>
    )
}
