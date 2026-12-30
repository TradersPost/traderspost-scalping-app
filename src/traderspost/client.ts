// The TradersPost API, called from the page with the SDK.
import { SymbolSearch } from '@traderspost/accounts'
import { createClient } from '@traderspost/sdk'
import { signIn } from './sign-in.ts'

const RETRIES = 2

/** Reads that came too fast are read again when the API says so. Nothing that changes something is ever sent again. */
const patientFetch: typeof fetch = async (input, init) => {
    for (let tries = 0; ; tries++) {
        const response = await fetch(input, init)
        const isRead = (init?.method ?? 'GET') === 'GET'
        if (response.status !== 429 || !isRead || tries === RETRIES) {
            return response
        }
        const seconds = Number(response.headers.get('Retry-After') ?? 1)
        await new Promise(resolve => setTimeout(resolve, seconds * 1000))
    }
}

export const traderspost = createClient({
    ...signIn.clientOptions,
    fetch: patientFetch,
})

export const symbols = new SymbolSearch(traderspost)
