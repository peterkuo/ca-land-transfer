# Canada Land Transfer Tax

An offline-first Canadian land transfer tax calculator for **Ontario (including Toronto double MLTT)**, **British Columbia (PTT)**, and **Quebec (Welcome Tax / Montréal)** with 2026 first-time home buyer rebates and exemptions.

> **Beta notice (`CA` region-specific):** This `(A)` hard-region-limited tool currently provides Canadian English (`en`) and Canadian French (`fr`) interfaces during Beta, while running 100% locally in your browser with zero tracking of your inputs.

## What it calculates (2026 rates)

- **Ontario & City of Toronto (Double LTT):** Provincial LTT plus Toronto Municipal LTT (including the April 1, 2026 graduated luxury rates over $3M for 1–2 residential units) and combined first-time home buyer rebates up to **$8,475** ($4,000 ON + $4,475 Toronto).
- **British Columbia (PTT):** Standard residential brackets (1% / 2% / 3% / 5% over $3M), First-Time Home Buyers' Program (full exemption on first $500k up to $835k, phasing out to $860k), and Newly Built Home Exemption (100% waived up to $1.1M, phasing out to $1.15M).
- **Quebec (Welcome Tax / Droits de mutation):** 2026 indexed provincial baseline and City of Montréal 2026 schedule (up to 4.0% over $3.113M), optional municipal assessment × comparative factor override, and Quebec's 2026 refundable tax credit for first-time buyers (up to **$5,875**, phasing out $750k–$1M).

*Disclaimer: Estimates only for local planning — not official legal, tax, or real estate advice. Always confirm final closing adjustments with your real estate lawyer or notary.*

## Page views & privacy

Calculations and saved state stay 100% on your device (`localStorage` only, never uploaded). On the official GitHub Pages site (`https://peterkuo.github.io/ca-land-transfer/`), [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ca-land-transfer/`, excluding URL parameters, fragments, user input, local previews, and offline files.

## Updates and offline use

- Browser tabs check for updates when opened online; installed home-screen apps update manually via **? → Check for updates and install**.
- Press `Ctrl+S` / `⌘S` or open **? → Download offline HTML** to save a self-contained single-file `ca-land-transfer.html` that works completely offline.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

And from `../webapp-kit`:

```sh
node tools/stability-lint.mjs ca-land-transfer
node tools/stability-smoke.mjs ca-land-transfer
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
