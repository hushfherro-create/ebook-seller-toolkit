# Contributing to Launch Kit

Thank you for helping African independent ebook sellers. Launch Kit is a small client-side tool. A useful change is one a seller can feel on a phone: a clearer price, a more honest fee estimate, a caption that sounds like a person, or a checklist item that prevents a failed launch.

## Ways to help

- Fix a calculation, a rounding rule, or a caption that reads badly.
- Improve keyboard access, contrast, or small-screen layout.
- Add a currency, a language, or a store preset, with the source of any fee you add.
- Report a bug with the phone or browser you used, what you entered, and what you expected.

Please do not add accounts, analytics, a server database, or a paid AI API. The point of this project is that a seller can use it without handing over their prices or buyer list.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL Vite prints. The four tools are Price, Earnings, Posts, and Checklist.

## Check your change

```bash
npm test
npm run build
```

`npm test` covers the price conversion, psychological rounding, earnings math, and caption templates. `npm run build` typechecks the app and writes a production build to `dist/`.

If you change a calculator, add or update a test in `tests/`. If you change a platform fee preset, say where the fee came from and that sellers should confirm the current fee on the platform.

## Project layout

- `index.html` — page structure and form labels
- `src/main.ts` — screen behaviour, copying, and localStorage
- `src/lib/pricing.ts` — naira conversion and suggested list prices
- `src/lib/earnings.ts` — fees, commission, and totals
- `src/lib/captions.ts` — English and French launch templates
- `src/lib/rates.ts` — live rates, cache, and offline fallback
- `src/data/checklist.ts` — launch checklist items
- `src/styles.css` — mobile-first layout

## Pull requests

1. Fork the repository and create a branch.
2. Keep the change focused. One fix or one feature is easier to review than a rewrite.
3. Run `npm test` and `npm run build`.
4. Describe what a seller can do after the change, and include a screenshot if the layout changed.

## Exchange rates and fees

Live rates are fetched in the browser. Do not commit API keys. There are none. If you add another rate source, it must work without a key, allow browser requests, and show a visible “rates as of” date.

Fee presets are starting points. Platforms change their prices. Keep the note that asks the seller to confirm the current fee.

## Code of conduct

Be direct and respectful. This project is for people selling their own books, often from a phone, often for the first time. Write issues and reviews as if that seller might read them.
