// Asks to sign in, or shows the chart and the buttons.

import { messageOf } from '@traderspost/accounts'
import { type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { TradingPage, WaitingPage } from './page/TradingPage.tsx'
import { signIn } from './traderspost/sign-in.ts'
import { SignIn } from './welcome/SignIn.tsx'
import { openWorkspace } from './workspace.ts'

if (location.hostname === 'localhost') {
    // TradersPost sends the person back to the address with numbers.
    location.hostname = '127.0.0.1'
}
const root = document.getElementById('root')
if (root === null) {
    throw new Error('index.html has no element with the id "root".')
}
const page = createRoot(root)
const show = (shown: ReactNode) => page.render(<StrictMode>{shown}</StrictMode>)

const result = await signIn.resume()
if (signIn.isSignedIn) {
    show(<WaitingPage problem={null} />)
    try {
        show(<TradingPage workspace={await openWorkspace(signIn.scopes)} />)
    } catch (error) {
        console.error(error)
        show(
            <WaitingPage
                problem={{
                    title: 'Your accounts could not be loaded',
                    text: messageOf(error),
                    canRetry: true,
                }}
            />,
        )
    }
} else {
    show(<SignIn reason={result === 'signed-in' ? null : result} />)
}
