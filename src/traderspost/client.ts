// The TradersPost API, called from the page with the SDK.
import { SymbolSearch } from '@traderspost/accounts'
import { createClient } from '@traderspost/sdk'
import { signIn } from './sign-in.ts'

const RETRIES = 2

/** Reads that came too fast, or got no answer, are read again. Nothing that changes something is ever sent again. */
const patientFetch: typeof fetch = async (input, init) => {
    for (let tries = 0; ; tries++) {
        const isLast = (init?.method ?? 'GET') !== 'GET' || tries === RETRIES
        const response = await fetch(input, init).catch(error => {
            if (isLast || init?.signal?.aborted) {
                throw error
            }

            return null
        })
        if (response !== null && (response.status !== 429 || isLast)) {
            return response
        }
        const seconds = Number(
            response?.headers.get('Retry-After') ?? 1 + 2 * tries,
        )
        await new Promise(resolve => setTimeout(resolve, seconds * 1000))
    }
}

export const traderspost = createClient({
    ...signIn.clientOptions,
    fetch: patientFetch,
})

export const symbols = new SymbolSearch(traderspost)
