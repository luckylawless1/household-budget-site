# DompetKita — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/luckylawless1/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/luckylawless1/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**DompetKita** is a household budget site for the Santoso family — a working,
offline, static site that runs in any browser on desktop and on a phone, with
no build step and no network request. It is an entry for the make.fun bounty
[“Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — November 2026 at a glance: income vs spending, balance left,
  savings progress, the most-used budget categories, and the latest transactions.
- **Transactions** — add, edit, and delete transactions; filter by category or
  type; search by description. Seeded with 30 realistic transactions
  (1–26 November 2026, in Indonesian rupiah).
- **Budget** — monthly limits per category with progress bars (amber past 80%,
  red over the limit); change any limit and the bars update.
- **Savings goals** — four family goals (emergency fund, holiday, laptop,
  kitchen renovation) with progress and an add-funds control.
- **Reports** — hand-drawn canvas charts: spending by category (donut),
  spending per week (bars), income vs spending, plus three concrete savings tips.
- **How it works** — a five-step guide and FAQ.

All figures are realistic Indonesian household figures in IDR (salary
Rp 12,500,000 + freelance Rp 1,200,000). Edits are kept in the visitor's own
browser (localStorage); nothing is sent anywhere. A “Reset to original data”
button restores the November 2026 seed figures.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` directly in a browser.

## Layout

- `app/` — the site: `index.html`, `style.css`, `data.js` (seed data),
  `app.js` (router, pages, charts)
- `main.ts` — entry program (Node 22, standard library only): copies `app/`
  and `screenshots/` to the output directory and writes `dossier.json`
- `vendor/makefun-frontend.ts` — make.fun library, copied unchanged from the kit
- `screenshots/` — real browser renders of the site
- `shots.json` — which views the screenshots were taken of

## License

MIT — see [LICENSE](LICENSE).
