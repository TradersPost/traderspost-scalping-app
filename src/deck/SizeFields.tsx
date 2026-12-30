import { useStore } from '@traderspost/react'
import type { Workspace } from '../workspace.ts'
import styles from './SizeFields.module.css'
import type { Fields } from './size.ts'

/** How much a tap trades, and the exits that are sent with an entry. */
export function SizeFields({ workspace }: { workspace: Workspace }) {
    const { size, chart } = workspace
    useStore(size)
    useStore(chart.market)
    useStore(workspace.book, 250)
    const { fields, presets, hasExits, tick } = size
    const field = (name: keyof Fields, label: string) => (
        <label className={styles.field}>
            {label}
            <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder={name === 'quantity' ? '' : 'None'}
                value={fields[name]}
                onChange={({ target }) =>
                    size.set({ [name]: target.value.trim() })
                }
            />
        </label>
    )

    return (
        <div className={styles.fields}>
            <fieldset className={styles.presets}>
                <legend className="tp-hint">Quantity of a tap</legend>
                {presets.map(one => (
                    <button
                        key={one}
                        type="button"
                        aria-pressed={one === fields.quantity}
                        onClick={() => size.set({ quantity: one })}
                    >
                        {Number(one).toLocaleString()}
                    </button>
                ))}
            </fieldset>
            <div className={styles.row}>
                {field('quantity', 'Quantity')}
                {hasExits && field('loss', 'Stop loss, ticks')}
                {hasExits && field('profit', 'Take profit, ticks')}
            </div>
            {hasExits && (
                <p className={styles.help}>
                    One tick is {tick}. The exits go with an order that opens or
                    adds to a position, not with Reverse.
                </p>
            )}
        </div>
    )
}
