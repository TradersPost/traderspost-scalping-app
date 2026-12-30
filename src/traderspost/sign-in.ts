import { Scope } from '@traderspost/sdk'
import { SignIn } from '@traderspost/sign-in'
import { API } from '../config.ts'

/** The sign-in of this tab. People see the name when they allow the app. */
export const signIn = new SignIn({
    appName: 'TradersPost scalping demo',
    api: API,
})

/** What is read and traded here, without real money. */
const PAPER_SCOPES: Scope[] = [
    Scope.ReadAccount,
    Scope.ReadTrading,
    Scope.WriteTradingPaper,
    Scope.StreamMarket,
    Scope.StreamTrading,
]

/** Goes to TradersPost, and asks for trading with real money only when the person chose it. */
export const goToSignIn = (isLive: boolean): Promise<void> =>
    signIn.start(
        isLive ? [...PAPER_SCOPES, Scope.WriteTradingLive] : PAPER_SCOPES,
    )
