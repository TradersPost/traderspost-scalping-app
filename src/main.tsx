// Asks to sign in, or shows the chart and the buttons.

import { startApp } from '@traderspost/react'
import { TradingPage } from './page/TradingPage.tsx'
import { signIn } from './traderspost/sign-in.ts'
import { SignIn } from './welcome/SignIn.tsx'
import { openWorkspace } from './workspace.ts'

await startApp({
    signIn,
    welcome: reason => <SignIn reason={reason} />,
    open: async ({ show }) =>
        show(<TradingPage workspace={await openWorkspace(signIn.scopes)} />),
})
