# Contributing

This is an official TradersPost app. It stays small, because it also shows how to use the TradersPost API and its TypeScript SDK in a real app. Fixes and clearer code are
welcome. For a bigger feature, open an issue first, or fork it and make it yours: that is what it is for.

```bash
npm ci
npm run demo        # the app with invented accounts, no sign-up needed
npm run check       # lint, types, unit tests and build
npx playwright install chromium
npm run test:e2e    # the built app in a browser, against the mock
```

- `npm run format` formats the code.
- [AGENTS.md](AGENTS.md) has the rules the code keeps to. They are for people too.
- A problem in the SDK goes to [traderspost-typescript-sdk](https://github.com/TradersPost/traderspost-typescript-sdk/issues).
- A security problem: see [SECURITY.md](SECURITY.md), not an issue.
