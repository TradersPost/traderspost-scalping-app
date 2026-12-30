// Asks to sign in, or shows the chart and the buttons.

import { startApp } from '@traderspost/react'
// The theme is there before anything is drawn.
import './theme.ts'
import { signIn } from './traderspost/sign-in.ts'
import { SignIn } from './welcome/SignIn.tsx'

await startApp({
    signIn,
    welcome: reason => <SignIn reason={reason} />,
    open: async ({ show }) => {
        // The chart is most of the app, and the sign-in does without it.
        const [{ openWorkspace }, { TradingPage }] = await Promise.all([
            import('./workspace.ts'),
            import('./page/TradingPage.tsx'),
        ])
        show(<TradingPage workspace={await openWorkspace(signIn.scopes)} />)
    },
})
