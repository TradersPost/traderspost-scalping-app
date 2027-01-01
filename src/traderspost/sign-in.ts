import { SignIn, tradeScopes } from '@traderspost/sign-in'
import { API } from '../config.ts'

/** The sign-in of this tab. People see the name when they allow the app. */
export const signIn = new SignIn({
    appName: 'TradersPost Scalping',
    api: API,
    // When it is opened to sign in at once. Real money is only asked for when the person chooses it.
    scopes: tradeScopes(false),
})

/** Goes to TradersPost, and asks for trading with real money only when the person chose it. */
export const goToSignIn = (isLive: boolean): Promise<void> =>
    signIn.start(tradeScopes(isLive))
