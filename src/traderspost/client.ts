// The TradersPost API, called from the page with the SDK.
import { patientFetch, SymbolSearch } from '@traderspost/accounts'
import { createClient } from '@traderspost/sdk'
import { signIn } from './sign-in.ts'

export const traderspost = createClient({
    ...signIn.clientOptions,
    fetch: patientFetch,
})

export const symbols = new SymbolSearch(traderspost)
