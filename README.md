# TradersPost scalping demo

**One-tap trading next to a live chart.** Big buttons that buy, sell, reverse and flatten, with no question before each order, at any broker
[TradersPost](https://traderspost.io) supports. Built with React and the
[TradersPost App Kit](https://github.com/TradersPost/traderspost-app-kit).

**Made to be changed by you and your AI coding agent:** take it as the start of [your own app](#build-your-own-app-from-it).

[![CI](https://github.com/TradersPost/traderspost-scalping-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/TradersPost/traderspost-scalping-demo/actions/workflows/ci.yml)

![A futures chart with a position on it, and beside it the profit, the quantities and the four buttons. All data is invented](docs/screenshot.png)

> **A demo, not trading advice.** While one-tap trading is on, **each tap sends a market order at once**, with real money too if you allow that.
> Try it with a paper account, read the code before you trust it with money, and use it at your own risk.

## Build your own app from it

**This repository is a starting point for you and an AI coding agent,** such as [Claude Code](https://claude.com/claude-code), [Codex](https://openai.com/codex) or [Cursor](https://cursor.com). You say what
your app should do, and the agent changes the code. The parts that are hard to get right are here already: the sign-in, live prices and positions, and one-tap orders with their safety checks.

1. **Get the code** and run it with invented accounts, as [below](#try-it-in-a-minute).
2. **Open the folder in your agent** and tell it what you want to make:

    ```text
    Read README.md and AGENTS.md first. I want to turn this demo into my own app:
    a one-tap app for MNQ only, with a button that closes half and a daily loss after which it turns itself off.

    Ask me what you need to know, and show me a short plan before you change anything.
    Try it out with the invented accounts of `npm run demo`, never with a live account.
    When it works, run `npm run check` and `npm run test:e2e`, and show me how it looks.
    ```

3. **Look at it, and ask for the next change.** There are more ideas under [Make it yours](#make-it-yours).

[AGENTS.md](AGENTS.md) is written for the agent: where things are, how to test a change, and what must never break, such as sending an order twice.
Most agents read it by themselves. Before you trade real money with what you made, have the code that sends orders reviewed, and try it with a paper account.

## Try it in a minute

You need [Node](https://nodejs.org) 24 or newer, and no account:

```bash
git clone https://github.com/TradersPost/traderspost-scalping-demo.git
cd traderspost-scalping-demo
npm ci
npm run demo
```

Open http://127.0.0.1:8902 and choose "Sign in to TradersPost", then "Allow". The accounts and prices are invented and gone when you stop it.

Then try this:

1. Set the largest position and choose **Turn on one-tap trading**.
2. Tap **Buy**, watch the profit move, and tap **Flatten**.
3. Search for `MNQ`, turn it on again, and try **Reverse**: long becomes short with one order.
4. Enter a stop loss and a take profit in ticks. They go with the next entry, and are lines on the chart.
5. Add indicators above the chart, or an **Alert** at a price. In the settings, a voice can say "Order filled". Three of the indicators are
   from [`@traderspost/indicators`](https://github.com/TradersPost/traderspost-indicators): the expected move of the day, the VIX term structure and In Play.

It works on a phone too:

<img src="docs/phone.png" width="250" alt="The same page on a phone: the chart above, the four buttons below it">

## What keeps it safe

There is no confirmation, so these take its place. They are in `QuickTrader` of
[`@traderspost/orders`](https://github.com/TradersPost/traderspost-app-kit/tree/main/packages/orders), where the tests of them are too:

- **It is off until you turn it on,** for one symbol in one account. Another symbol, another account or a reload turns it off.
- **It has a largest position.** A tap that would go over it does nothing.
- **One entry at a time.** The next one waits until the position shows the last, so a double tap is one order.
- **An order is never sent twice.** When no answer comes, nothing new is opened until you have looked and turned it on again.
- **Flatten always works while it is on.** It does not wait for its turn: it cancels the orders in the symbol, then closes the position.
- **No stop loss is left behind.** A tap that would leave one without its position is refused. Flatten and Reverse cancel them first.
- **Real money is allowed apart,** with a box on the sign-in page, and marked in red.

It does not know what you can afford to lose. Set limits at your broker too.

## Use it with your TradersPost account

```bash
npm run dev
```

Open http://127.0.0.1:8902 and sign in on TradersPost. There is no key to create and nothing to configure: the app registers itself and never sees
your password. It asks for these permissions:

| Permission            | For                                               |
| --------------------- | ------------------------------------------------- |
| `read:account`        | Your broker accounts                              |
| `read:trading`        | Positions, orders and balances                    |
| `write:trading:paper` | Orders in paper accounts                          |
| `stream:market`       | Live candles and quotes                           |
| `stream:trading`      | Live changes of positions and orders              |
| `write:trading:live`  | Orders with real money, **only when you tick it** |

**The public API is not open to everyone yet.** Until it is, use `npm run demo`. The [documentation](https://docs.traderspost.io) has the news.

## The heart of it

```ts
import { QuickTrader } from '@traderspost/orders'

const quick = new QuickTrader({ client, book, capabilities, onEnd: say })

// Once, after the person read what it means and said yes.
quick.arm(instrument, largestPosition)

buyButton.onclick = () => quick.enter('buy', '1')
reverseButton.onclick = () => quick.reverse()
flattenButton.onclick = () => quick.flatten()

quick.whyNot('buy', '1') // Why the button does nothing now, or null.
```

## Good to know

- **A tap is a market order.** It fills at the price of that moment, which can be another than the one you saw.
- **Reverse is one order where the broker takes that,** as for futures at Tradovate, and two elsewhere: it closes the position, then opens the
  other side. If the second one is refused you hold nothing, and the app says so. Where the broker sells nothing short, as with most crypto, a
  long position cannot be reversed.
- **The stop loss and take profit count from the last price,** not from your fill, and only where the broker takes them with an order. Reverse sends
  none.
- **It is as fast as the way to your broker.** Each order goes from the page to TradersPost and from there to the broker. It is not for trading in
  milliseconds.
- **The quantities you enter are kept in this browser.** That one-tap trading was on is not.
- **The App Kit is not on npm yet.** Its packages are installed from its GitHub release, which `.npmrc` allows.
- **Two indicators need the daily closes of Cboe:** the expected move and the VIX term structure, of [`@traderspost/indicators`](https://github.com/TradersPost/traderspost-indicators). A page
  can not get those by itself, so `closesPlugin` in [`vite.config.ts`](vite.config.ts) answers for them from `npm run demo`, `npm run dev` and
  `vite preview`, and only when the chart shows one of the two. On a server without Vite, mount `historyHandler` of the package: without it
  these two draw nothing.
- **There is no server.** The tokens are in the `sessionStorage` of the open tab and gone when it closes. [SECURITY.md](SECURITY.md) has more.

## Keep it on your server

The app remembers the quantities, price alerts, indicators, drawings and the theme in the browser. To have that on every device of a person, keep it on your server. It is one call,
as the first thing in `open` of [`main.tsx`](src/main.tsx), when the person is signed in and before the page is drawn:

```ts
import { openServerStorage, setStorage } from '@traderspost/accounts'

setStorage(
    await openServerStorage({
        // Everything of this person: { 'traderspost-theme': 'light', ... }
        load: () => fetch('/api/kept').then(answer => answer.json()),
        save: async (key, value) => {
            const answer = await fetch(`/api/kept/${encodeURIComponent(key)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(value),
                keepalive: true,
            })
            if (!answer.ok) {
                throw new Error(`Not saved: ${answer.status}`)
            }
        },
    }),
)
```

Nothing else in the app changes: the quantities go there, the parts of the App Kit keep theirs there, and what you add with `readStored` and `writeStored` goes there too. Your server needs a sign-in of its own and one
table with the person, the key and the value. More is in the
[App Kit](https://github.com/TradersPost/traderspost-app-kit/tree/main/packages/accounts#keep-it-on-your-server). The tokens of TradersPost stay in the tab, and that
one-tap trading was on is never kept.

## Make it yours

Some ideas to ask your agent for:

- "Add a button that closes half."
- "Turn one-tap trading off when I lost $200 today."
- "Say the price too when an order fills."
- "Show two charts of the same symbol, one minute and five."

To put it online, run `npm run build` and serve `dist/` over `https` at the root of a domain. Give it your own logo and name: the TradersPost logo
and those of the brokers are trademarks of their owners, and only show what TradersPost connects to.

| Command            | What it does                                                                       |
| ------------------ | ---------------------------------------------------------------------------------- |
| `npm run demo`     | Runs the app with invented accounts                                                |
| `npm run dev`      | Runs it with your TradersPost account                                              |
| `npm run check`    | Lint, types, unit tests and build                                                  |
| `npm run test:e2e` | The browser tests. The first time, run `npx playwright install chromium` before it |

For an order form that asks before each order, see the [chart demo](https://github.com/TradersPost/traderspost-chart-demo). For all accounts on one
page, see the [portfolio demo](https://github.com/TradersPost/traderspost-portfolio-demo).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md) for security problems.

## License

[Apache 2.0](LICENSE). The charts are drawn by [Vela](https://velacharts.dev), and the font is [Inter](https://rsms.me/inter/): see
[NOTICE](NOTICE).
