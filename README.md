# Lumbung — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/akbar9696/lumbung-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/akbar9696/lumbung-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the Rivera family (Maya + Jordan, two kids), November 2026, demo figures in USD. Zero-based: every dollar gets a job before the month starts. Built for [make.fun's "Make the best household budget site" bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457), $50 in USDC.

Pages (all linked, all working, no network, no sign-in):
- **Overview** — safe-to-spend hero with its arithmetic, next steps, KPIs, spending donut, 6-month cash flow, recent activity, goals.
- **Budget** — 12 buckets with plan vs spent bars (amber past 90%, red over), month switcher Nov/Oct, add-an-expense form that updates the table live, full transaction list, CSV download, demo reset.
- **Bills** — 8 recurring bills with due dates, Mark paid / Undo, and a cash check against Checking.
- **Debts** — snowball vs avalanche comparison with a real monthly simulation (interest accrues at APR/12, minimums first, extra to the first open debt), debt-free date, and an extra-payment slider.
- **Goals** — 4 savings jars with progress, per-payday amount, projected finish date, Add $50/$150 buttons.
- **Reports** — November vs October by bucket, cash flow Jun–Nov, balance sheet and net worth.

State persists in the browser's localStorage; figures are a demo household's, not a bank feed.

Run: `node serve.ts` → http://localhost:8080
