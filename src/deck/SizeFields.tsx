import { NumberField, useStore } from '@traderspost/react'
import { ToggleGroup, ToggleGroupItem } from '@traderspost/ui/toggle-group'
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
        <NumberField
            label={label}
            placeholder={name === 'quantity' ? '' : 'None'}
            value={fields[name]}
            onChange={({ target }) => size.set({ [name]: target.value.trim() })}
        />
    )

    return (
        <div className={styles.fields}>
            <ToggleGroup
                aria-label="Quantity of a tap"
                variant="outline"
                spacing={1.5}
                className={styles.presets}
                value={[fields.quantity]}
                onValueChange={([one]) => {
                    // Empty at a tap on the one that is chosen, which stays.
                    if (one !== undefined) {
                        size.set({ quantity: one })
                    }
                }}
            >
                {presets.map(one => (
                    <ToggleGroupItem key={one} value={one}>
                        {Number(one).toLocaleString()}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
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
