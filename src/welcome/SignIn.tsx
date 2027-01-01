import { type NotSignedIn, SignInPage } from '@traderspost/react'
import { goToSignIn } from '../traderspost/sign-in.ts'

export const SignIn = ({ reason }: { reason: NotSignedIn | null }) => (
    <SignInPage
        title={<>See it. Tap&nbsp;it.</>}
        lead="Buy, sell, reverse and flatten with one tap, next to a live chart, at the broker you already have."
        help="One-tap trading is off until you turn it on. This app never sees your password."
        footer="An official TradersPost app, built with the App Kit."
        asksForLive
        reason={reason}
        onSignIn={goToSignIn}
    />
)
