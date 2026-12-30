import { useStore } from '@traderspost/react'
import type { Workspace } from '../workspace.ts'
import { Buttons } from './Buttons.tsx'
import styles from './Deck.module.css'
import { Fills } from './Fills.tsx'
import { PositionCard } from './PositionCard.tsx'
import { SizeFields } from './SizeFields.tsx'
import { Switch } from './Switch.tsx'

/** Everything that trades, beside the chart: what is held, how much a tap trades, and the buttons. */
export function Deck({ workspace }: { workspace: Workspace }) {
    const { notice } = workspace
    useStore(notice)

    return (
        <section className={styles.deck} aria-label="Trading">
            <PositionCard workspace={workspace} />
            <SizeFields workspace={workspace} />
            <Buttons workspace={workspace} />
            <p
                className={styles.notice}
                role="status"
                data-bad={notice.isBad || undefined}
            >
                {notice.text}
            </p>
            <Switch workspace={workspace} />
            <Fills workspace={workspace} />
        </section>
    )
}
