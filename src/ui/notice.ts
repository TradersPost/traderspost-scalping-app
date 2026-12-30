import { Store } from '@traderspost/accounts'

const SHOWN_MS = 10_000

/** What became of the last tap. What went wrong stays until the next one. */
export class Notice extends Store {
    text = ''
    isBad = false
    #timer: ReturnType<typeof setTimeout> | undefined

    say(text: string, isBad = false): void {
        clearTimeout(this.#timer)
        this.text = text
        this.isBad = isBad
        this.changed()
        if (text !== '' && !isBad) {
            this.#timer = setTimeout(() => this.say(''), SHOWN_MS)
        }
    }
}
