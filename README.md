# Launch Kit

Free tools for African independent ebook sellers.

You finished the book. Now you have to price it in naira, guess what a buyer in Accra or Abidjan should pay, work out what Selar or Gumroad will keep, write the launch posts, and remember the steps that usually get skipped. Launch Kit puts those jobs on one phone-friendly page. There is no account, and nothing you type is stored on a server.

**Live app:** https://ebook-launch-kit.apps.grok.bot

Built by Habeeb Adesola, a Nigerian ebook author and marketer in Akure. Built with Grok. This is an open-source portfolio project for sellers on Selar, Payhip, Gumroad, and similar stores.

## Who it is for

Independent authors and marketers in Nigeria, Ghana, Kenya, South Africa, francophone Africa, and the diaspora who sell ebooks themselves. Most of them launch from a phone, price first in naira, and need a clear answer before they publish a store listing.

## The problem

The hard part is rarely the upload. It is the practical work around the upload:

- A naira price does not tell a buyer in another country what the book costs.
- Platform fees and affiliate commissions are easy to underestimate.
- Launch posts have to be rewritten for WhatsApp, Instagram, TikTok, X, and Facebook, and sometimes in French.
- A first launch fails in small ways: no test download, no payout details, one announcement and then silence.

Launch Kit is a small, free answer to that work.

## Features

1. **Ebook price calculator.** Enter a price in naira. The app shows the equivalent in GHS, KES, ZAR, XOF, XAF, USD, GBP, CAD, and EUR, using a free public exchange-rate API. It also suggests a rounded local list price. The page shows the date the rates are from. If the live request fails, it uses rates saved in the browser, then a bundled offline snapshot.
2. **Earnings and affiliate calculator.** Enter the price, platform fee, optional fixed fee, affiliate commission, and number of sales. The app shows what you keep per sale, what the affiliate earns, and the totals. Presets cover common Selar, Payhip, and Gumroad starting points. Confirm the current fee on your platform before you publish a price.
3. **Book launch post generator.** Enter the title, a one-line pitch, the audience, and the store link. The app writes captions for TikTok, Instagram, X, WhatsApp status, and Facebook, in English and French, from templates. Each caption has a copy button. No paid AI API is used.
4. **Launch checklist.** A practical checklist for launching an ebook in Africa. Progress is saved in the browser with `localStorage`.

The app is mobile-first, works without an account, and keeps calculator drafts and checklist progress on the device.

## Screenshots

![Launch Kit on a phone, showing the naira price field](docs/screenshots/mobile-home.jpg)

![Suggested local prices for a ₦3,500 ebook](docs/screenshots/mobile-prices.jpg)

![Earnings after a Selar fee and a 20% affiliate commission](docs/screenshots/mobile-earnings.jpg)

![English launch captions with copy buttons](docs/screenshots/mobile-posts.jpg)

![Launch checklist with progress saved on the device](docs/screenshots/mobile-checklist.jpg)

![Price calculator on a desktop screen](docs/screenshots/desktop-prices.jpg)

## Tech stack

- HTML, CSS, and TypeScript
- [Vite](https://vite.dev/) for local development and the production build
- [Vitest](https://vitest.dev/) for calculator tests
- Exchange rates from the free [currency-api](https://github.com/fawazahmed0/exchange-api), with [ExchangeRate-API](https://www.exchangerate-api.com) as a second live source
- `localStorage` for the rate cache, form drafts, and checklist progress

No backend. No API keys. No user accounts.

## Run locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/hushfherro-create/ebook-seller-toolkit.git
cd ebook-seller-toolkit
npm install
npm run dev
```

Open the local URL Vite prints.

```bash
npm test
npm run build
npm run preview
```

`npm test` checks price conversion, suggested local prices, earnings math, and caption templates. `npm run build` typechecks the project and writes the static site to `dist/`.

## How the calculators work

The price calculator converts through US dollar rates:

```text
amount in target currency = naira price × (target units per USD ÷ naira per USD)
```

Suggested list prices are guides:

- Dollars, pounds, Canadian dollars, and euros round to the nearest price ending in `.99`.
- Naira prices round to 50, 100, or 500, depending on the amount.
- Cedis round to the nearest cedi, or the nearest 5 cedis from 15 upward.
- Shillings round to the nearest 50, and a round hundred from 200 upward becomes a price ending in 9, such as 499.
- Rand prices from 20 upward round to the nearest price ending in 9.
- CFA francs round to the nearest 100, or the nearest 500 from 1,000 upward.

The earnings calculator uses:

```text
platform fee = price × fee % + fixed fee
affiliate earnings = price × commission %
you keep = price − platform fee − affiliate earnings
```

Commission is calculated on the listed price. Some stores calculate it on the amount left after their own fee.

## Good first issues

These are starter issues for a first contribution:

1. **Add more African currencies.** Let the price calculator also show UGX, TZS, RWF, EGP, and MAD, with a suggested list price for each.
2. **Add another caption language.** Add Hausa, Yoruba, Igbo, Nigerian Pidgin, or Swahili templates beside English and French.
3. **Start the price calculator from another currency.** Some sellers price first in cedis, shillings, or dollars. Let them choose the input currency.
4. **Print or share the checklist.** Add a print-friendly checklist view that does not depend on the rest of the page.
5. **Add a dark theme.** Keep the current contrast and make the theme follow the phone setting, with a manual switch.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). Please keep the app client-side: no accounts, no server storage, and no paid AI API.

## Licence

[MIT](LICENSE).

Exchange-rate data remains subject to the terms of the source that supplied it. The bundled offline snapshot comes from the CC0 currency-api and is only a fallback when live rates and the browser cache are unavailable.
