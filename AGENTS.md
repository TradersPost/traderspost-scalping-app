# Rules for working on this app

For AI coding tools and for people. It sends real orders at a tap, so a mistake costs money. Read "Never break these" first.

## What it is

A live chart, and beside it buttons that buy, sell, reverse and flatten without a question before each order. TypeScript, React and Vite, with no
server of its own. It is made with the [TradersPost App Kit](https://github.com/TradersPost/traderspost-app-kit):

| Package                 | What it does here                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `@traderspost/orders`   | `QuickTrader` sends every order, and decides when a button does nothing                                             |
| `@traderspost/accounts` | Accounts, positions, orders, profit, the symbol search and wording                                                  |
| `@traderspost/chart`    | The chart, and the position and orders on it                                                                        |
| `@traderspost/react`    | The components: sign-in page, top bar, chart, account menu, symbol search, position, one-tap buttons and `useStore` |
| `@traderspost/ui`       | The general components, those of [shadcn/ui](https://ui.shadcn.com): badges, toggles and about fifty more           |
| `@traderspost/sign-in`  | The sign-in to TradersPost, its tokens and their renewal                                                            |
| `@traderspost/mock`     | The pretend API of `npm run demo` and the tests                                                                     |
| `@traderspost/vite`     | The security policy, the license texts and the port of the build                                                    |

A change of one of these is made in that repository, not in `node_modules`. How something looks is here.

## Commands

| Command            | What it does                                                                          |
| ------------------ | ------------------------------------------------------------------------------------- |
| `npm run demo`     | Runs it with invented accounts, at http://127.0.0.1:8902. **Use this while you work** |
| `npm run dev`      | Runs it against TradersPost, with the accounts of whoever signs in                    |
| `npm run check`    | Lint, types, unit tests and build. Has to pass before a change is done                |
| `npm run test:e2e` | The built app in a browser, against the mock                                          |
| `npm run format`   | Formats the code                                                                      |

The demo has a scenario for what can go wrong, such as `broker-down`, `market-closed` and `new-person`. Start in one with
`MOCK_SCENARIO=crash npm run demo`, or go to another while it runs:

```bash
curl http://127.0.0.1:8903/mock/scenarios
curl -X PUT http://127.0.0.1:8903/mock/scenario -d '{"name":"crash"}'
```

## Never break these

1. **Only `QuickTrader` sends an order.** Do not call `client.orders` or `client.positions` to change something.
2. **Only the person turns it on,** with the button under the words that say what it means. Never call `arm` by itself: not after a reload, not for
   another symbol or account, and do not keep that it was on.
3. **Nothing sends an order but a tap of the person.** No timer, no signal, no price. No keyboard shortcut either: a key is pressed by accident.
4. **An order is never sent again by itself.** No answer means the broker may have it. `QuickTrader` stops then: leave it so.
5. **Flatten is never held up.** It works while an order is on its way and while the connection is down.
6. **An entry whose stop loss cannot be worked out is not sent.** Without it, it is not what the person asked for.
7. **Real money is marked,** and allowed apart on the sign-in page.
8. **A refresh token is used once.** `@traderspost/sign-in` takes care of it. Do not read or store the tokens yourself.
9. **No secret in the code or in `.env`.** `VITE_` variables end up in the page. The app needs no client secret.
10. **No script from another site,** and no wider `Content-Security-Policy` than needed: any script in the page can read the tokens.
11. **No polling.** Positions, orders and prices are read once, then the stream tells of changes.

## Where things are

| Where              | What is in it                                                               |
| ------------------ | --------------------------------------------------------------------------- |
| `src/workspace.ts` | Everything behind the page: the stream, the account, the chart, the buttons |
| `src/deck/`        | All that trades: position, quantities, the four buttons, the switch, fills  |
| `src/deck/size.ts` | What a tap trades and its exits in ticks, kept in the browser               |
| `src/page/`        | The page and its header                                                     |
| `src/traderspost/` | The sign-in and the client of the API                                       |
| `src/welcome/`     | The words of the sign-in page                                               |
| `src/theme.ts`     | Dark or light, made before anything is drawn                                |
| `mock/`            | Runs the app on invented accounts. Not part of the build                    |
| `test/`, `e2e/`    | Unit tests (Vitest) and browser tests (Playwright)                          |

## How the code is written

- A `.ts` file knows nothing of React. What changes over time is a `Store` (of `@traderspost/accounts`), and a `.tsx` file draws it with `useStore`.
- For a button, a field, a card or a badge take the component: one for trading from `@traderspost/react`, and else one from `@traderspost/ui`. Plain
  elements have no look of their own.
- The styles of a component are in the `.module.css` beside it, and only for what the components do not do. `src/styles.css` has the theme.
- Types are strict. No `any`, no `!`: check, or throw with a message that says what is wrong.
- Do not write rules for one broker: ask `Capabilities` what it takes, so that the app works with the next one too.
- A button that does nothing says why in words on the page. A phone has no tooltip.
- Nothing moves under a thumb: what comes and goes is below the buttons, not above them.
- Profit is green and loss is red, always with its sign too.
- A broker is shown with `BrokerLogo` and its name beside it. Its logo is a trademark of its owner: do not change it, and never say that a broker is a
  partner.
- What the app remembers goes through `readStored`, `writeStored` and `onStored` of `@traderspost/accounts`, never straight to `localStorage`: then one
  `setStorage` keeps all of it on a server. Look at what comes back before you use it, as it can be of an older version.
- Colors are the variables of `@traderspost/ui` (`--foreground`, `--card`, `--border`, `--up` and so on), so that the light theme works too.
- A change of behavior comes with a test. For anything that trades, a browser test counts what was sent.

## Where to look things up

- The API: https://docs.traderspost.io
- The App Kit: the `README.md` and `src/` of each package in `node_modules/@traderspost/`
- The SDK: `node_modules/@traderspost/sdk/README.md` and its types
