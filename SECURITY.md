# Security

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use **Report a vulnerability** on the Security tab of this repository (private
vulnerability reporting), or write to support@traderspost.io. We will reply within a few business days.

Never send a real API token, a broker credential or an account number in a report.

## If you build on this app

- **The tokens are in the page.** They are in the `sessionStorage` of the tab, where every script of the page can read them. That is why the
  page loads no script from elsewhere and its `Content-Security-Policy` only allows connections to the TradersPost API. If you add a
  script, an analytics tool or another API, you change who can reach the tokens. Keep them on a server of your own if you need that.
- **Nothing secret goes in `.env`.** Everything named `VITE_` ends up in the page.
- **A script in the page can trade.** With the token it can send orders, and here no question stands in between. One more reason to add none.
- **Live trading is a permission of its own.** The app asks for it only when the person ticks the box. Keep it that way.
