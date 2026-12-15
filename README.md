<div align="center">

# Aurum

**See where every dollar comes from. Know where every dollar goes.**

Aurum is a source-available personal finance operating system — a complete, granular, real-time picture of your money: cash flow, net worth, budgets, subscriptions, assets, and every income stream you own.

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Features](#-core-features) • [Screenshots](#-screenshots) • [Getting Started](#-getting-started) • [API Docs](DOCS.md) • [Security](#-security--self-hosting) • [Contributing](#-contributing) • [License](#-license)

</div>

## 🖼️ Screenshots

<div align="center">

<img src="images/1.png" alt="Aurum dashboard — real income, spending, savings rate, spending by category, and recent transactions" width="100%" />

<br /><br />

<img src="images/2.png" alt="Aurum net worth timeline with full asset allocation breakdown" width="100%" />

<br /><br />

<table>
<tr>
<td width="50%"><img src="images/3.png" alt="Capital grouped by type (income / neutral / drain) and by risk level" /></td>
<td width="50%"><img src="images/4.png" alt="Transactions list with filters" /></td>
</tr>
<tr>
<td width="50%"><img src="images/5.png" alt="Cash flow chart, income vs. expense by month" /></td>
<td width="50%"><img src="images/6.png" alt="Category spending report over time" /></td>
</tr>
</table>

</div>

---

## 📖 Overview

Most finance apps show you a pie chart of last month's spending and call it a day. **Aurum goes further.**

It's built for people who don't just want to **log** transactions — they want to understand the **mechanics** of their money: how capital grows or shrinks over time, which assets are pulling their weight, which subscriptions are quietly draining them, and which income streams are actually passive versus which just look that way on paper.

Aurum treats your financial life as a **system**, not a spreadsheet.

## 💡 Why Aurum

- **Fragmentation is the enemy.** Bank apps, brokerage apps, crypto wallets, spreadsheets, subscription trackers — your financial picture is scattered across a dozen tools that don't talk to each other.
- **Most trackers stop at "what happened."** Aurum also flags rising spending categories, unbudgeted expenses, and shifts in your savings rate — before they become a problem.
- **The 80/20 rule, enforced.** Aurum can group your capital by risk level and warn you the moment too much of it is exposed.
- **It should be free, forever — for you.** Financial clarity shouldn't sit behind a paywall. Aurum is source-available and self-hosted — your data never leaves your own server, and personal use is free forever. (See [License](#-license) — the code is open to read, run, and modify, but not to resell.)

## 🧩 Core Features

### 💰 Cash Flow & Transactions
Log income, expenses, and transfers across as many accounts as you want, organized into categories (with one level of subcategories) plus free-form tags, and searchable. One purchase spanning multiple subcategories of the same parent (a grocery receipt part "Sweets", part "Alcohol") can be recorded as a single split transaction instead of several — every report and chart still counts each share under its own category. Already have history elsewhere? Open **Upload statement** from Transactions to import a Kaspi Gold or Freedom Bank PDF, a Tradernet/Freedom Broker XLSX statement, or a CSV export from another bank. Kaspi PDFs may contain either a text layer or scanned pages; scanned statements use isolated local OCR, are accepted only when their opening balance, operations and closing balance reconcile, and require explicit row-by-row confirmation. PDF/XLSX documents are reviewed before import; CSV includes built-in profiles for T-Bank, monobank and PrivatBank plus manual column mapping. A dedicated Cash Flow view charts income vs. expense month by month.

### 📈 Net Worth Engine
A live net worth timeline (30 days to all-time) aggregating cash and every manually tracked asset — investments, crypto, real estate, vehicles, precious metals — into one number, with a full breakdown by asset class, by how each asset behaves (income / neutral / drain), and by risk level.

### 🪙 Crypto Assets
Crypto holdings remain part of Net Worth as tracked assets, including their live valuation and buy/sell history. They are no longer exposed as a separate primary-navigation tab.

### 🎯 Budgets, Goals & Recurring Payments
Set a monthly limit per category and watch progress bars fill up. Track savings goals with a running contribution log. Register recurring bills and post them with one click when they're due — nothing runs automatically in the background.

### 📊 Reports & Advice
Rank every category by total spend over any custom period to find what's actually eating your budget. A rules-based Advice tab surfaces rising spending categories, unbudgeted top expenses, and month-over-month savings rate trends in plain language.

### 🧮 Returns Calculator
A standalone ROI calculator: enter what you'd invest and what it would pay you monthly, and see the annual return, payback period, and a compound-interest projection — with a year-by-year comparison chart of compounding vs. just banking the cash — before you commit to a purchase.

### 🔔 Proactive Alerts
Aurum watches your numbers in the background and surfaces a warning the moment something crosses a threshold you configure: a sustained negative cash flow streak, a declining net worth trend, an over-budget category, too much capital sitting at risk, or cash sitting idle in an account for too long.

### 🌐 Bilingual, Mobile-First
Full Russian/English UI with a language switch in Settings, a light/dark/system theme toggle, and every screen designed mobile-first from day one.

The main navigation includes an in-app **Help / Справка** guide for every primary product area. Complex workflows such as envelope budgeting, categorization rules, budgets, and statement import also include compact, touch-friendly explanations and examples directly on the page.

### 💾 Full Backup & Restore
Export your entire dataset — accounts, transactions, assets, budgets, goals — to a single JSON file at any time, and restore it later on a fresh install.

## 🚀 Getting Started

Aurum ships as three containers — Postgres, a FastAPI backend, and an nginx-served frontend — wired together with Docker Compose. No local Python, Node, or Postgres installation needed; Docker is the only requirement.

### 1. Install Docker

You need **Docker Engine** and the **Docker Compose plugin** (the `docker compose` command, not the older standalone `docker-compose`).

- **macOS / Windows:** install [Docker Desktop](https://www.docker.com/products/docker-desktop/) — it bundles both.
- **Linux:** follow the [official install guide](https://docs.docker.com/engine/install/) for your distribution, then install the [Compose plugin](https://docs.docker.com/compose/install/linux/) if it isn't already included.

Confirm both are available:

```bash
docker --version
docker compose version
```

### 2. Get the code

```bash
git clone https://github.com/Zproger/Aurum.git
cd Aurum
```

### 3. Configure your environment

Copy the template and open it in an editor:

```bash
cp .env.example .env
```

At minimum, change these two before going any further:

| Variable | What it does |
|---|---|
| `AURUM_POSTGRES_PASSWORD` | Password for Aurum's own Postgres container. The template ships with `change-me` on purpose — replace it with something real. |
| `AURUM_BASIC_AUTH_USER` / `AURUM_BASIC_AUTH_PASSWORD` | Optional second, browser-native password perimeter. Leave both blank to use only Aurum's own account login and avoid two password prompts. |
| `AURUM_TELEGRAM_BOT_TOKEN` | Optional BotFather token for the Telegram bot and Mini App. Keep it only in `.env`; revoke it immediately if it is ever pasted into chat or committed. |
| `AURUM_TELEGRAM_WEBAPP_URL` | Optional public HTTPS origin opened by the Mini App. Leave blank when using only bot quick entry. |

Everything else in `.env` (currency, CORS, the port Aurum listens on) has a sensible default and can be left alone for a first run.

Optional Tradernet/Freedom Broker live portfolio access uses a dedicated
read-only API key. Set `AURUM_TRADERNET_API_PUBLIC_KEY` and
`AURUM_TRADERNET_API_SECRET_KEY`, then restart the backend. Do not enable
trading permission on this key: Aurum intentionally exposes only balances and
open positions and never sends order commands.

### 4. Start it

```bash
docker compose up -d --build
```

This builds the backend and frontend images, starts Postgres, waits for it to report healthy, then starts the backend (which runs every database migration automatically — nothing to do by hand) and finally the frontend. First run takes a minute or two; after that, images are cached and it's seconds.

Existing populated pre-workspace databases can upgrade without clearing financial records: core rows and category budgets retain the legacy `NULL` workspace namespace, original values, and links. No user, owner, or ownership transfer is invented. A legacy budget linked to an already workspace-scoped category is rejected transactionally; retain the database and investigate the relationship rather than resetting it. The migration itself does not activate or reassign finance; the separate required-auth deployment default still keeps financial APIs closed. See [migration safeguards](docs/deployment-pull.md#migration-and-installation-safeguards).

### 5. Open it

Read the one-time first-owner code from the backend startup log:

```bash
docker compose logs backend
```

Then visit **http://localhost:3000/login** (or the port set by
`AURUM_WEB_PORT`) and enter that code, your login, display name, and a password
of at least 12 characters. Aurum creates the first owner and a private personal
workspace. This checkpoint intentionally keeps every financial screen/API
closed after sign-in until the separate finance-readiness rollout; existing
legacy financial rows remain preserved in their original `NULL` namespace.

### 6. Check it's healthy (optional)

```bash
docker compose ps
```

All three containers (`db`, `backend`, `web`) should show `healthy`. If `web` or `backend` doesn't, check its logs:

```bash
docker compose logs backend
docker compose logs web
```

### Everyday operations

```bash
docker compose down          # stop everything, keep your data
docker compose up -d         # start it again later
docker compose down -v       # stop AND permanently delete your data — be sure
git pull && docker compose up -d --build   # update to newer code
```

Your data lives in a Docker named volume (`aurum_pgdata`), not in the repo folder — it survives `docker compose down`, image rebuilds, and `git pull`. It's only gone if you explicitly run `docker compose down -v` or delete the volume yourself. For anything short of that, use the in-app **Settings → Backup & Restore** to export a JSON snapshot of everything before making risky changes.

## 🔌 API

Aurum's financial features have a JSON REST API documented in
**[DOCS.md](DOCS.md)**. In this first-owner release the default required-auth
deployment deliberately returns `503` for financial routes, and suppresses
Swagger/ReDoc/OpenAPI. The API and interactive `/api/docs` are available only
when an operator explicitly selects legacy auth-disabled mode; do not use that
mode on a network-exposed instance without an appropriate perimeter.

## 🔒 Security & Self-Hosting

**Aurum's `/login` entry is an identity-session surface, not a completed multi-user financial security rollout.** Develop/test Compose enables it and the first-owner ceremony by default, while required mode blocks every financial screen and API route even after sign-in. Legacy auth-disabled mode remains available for the existing single-installation finance UI. See [the deployment limitations](docs/deployment-pull.md#loginaccess-surface-bounded-frontend-slice).

- If you explicitly disable application authentication and leave `AURUM_BASIC_AUTH_USER` / `AURUM_BASIC_AUTH_PASSWORD` unset, **anyone who can reach the container can read, edit, and delete all financial data.** Keep that combination restricted to loopback.
- With `AURUM_APP_AUTH_REQUIRED=true`, Aurum's own account login protects finance. Basic Auth is an optional second perimeter; leave both Basic Auth variables blank if you do not want a second password prompt.

### Two settings that decide who can reach you

The defaults allow LAN and reverse-proxy access so the same Compose file works on a workstation, NAS, or server:

| Variable | Default | What it does |
|---|---|---|
| `AURUM_BIND_ADDRESS` | `0.0.0.0` | Which host interface publishes port 3000. Set `127.0.0.1` for host-only access. |
| `AURUM_ALLOWED_HOSTS` | `*` | Hostnames Aurum answers to. Replace `*` with an explicit space-separated list to enable DNS-rebinding protection. |

If you open the bind address, add whatever you type in the address bar to `AURUM_ALLOWED_HOSTS` too — the LAN IP, your domain, a `.local` name. Forgetting the second one is the usual cause of a `421` on an otherwise working setup.

Plain HTTP is supported for LAN use and as a Cloudflare Tunnel origin. To
require HTTPS for login and initial-owner setup, set
`AURUM_ALLOW_INSECURE_HTTP=false`.

For Cloudflare Tunnel running on the Docker host, use
`http://127.0.0.1:3000` as the origin. If cloudflared runs in another
container, use the Docker host's LAN address and port `3000`. Cloudflare
provides HTTPS to the browser; a second origin certificate is not required.

### Serving it over HTTPS

Aurum speaks plain HTTP by design — certificates belong to a dedicated terminator, not to the app's own nginx. Basic Auth sends your password on **every** request, so without TLS anyone who can see the traffic has it.

### Telegram Mini App

Telegram access is optional. It reuses Aurum's own users and workspace roles;
Telegram usernames are never treated as proof of identity.

1. Revoke any bot token that has appeared in chat, logs, or Git and generate a
   fresh one with `@BotFather`.
2. Put `AURUM_TELEGRAM_BOT_TOKEN` in the private `.env` file. The bot's quick
   transaction entry works without a domain or inbound port.
3. For the optional Mini App, also put your public HTTPS Aurum origin in
   `AURUM_TELEGRAM_WEBAPP_URL` and configure the same URL in `@BotFather`.
4. Start Aurum with `docker compose --profile telegram up -d --build`.
5. Sign in to Aurum once, open Settings → Telegram, create a one-time code and
   send `/link CODE` to the bot in a private chat.

After linking, the Mini App validates Telegram's signed `initData` on the
server and opens the correct Aurum account without asking for the Aurum
password again. The code is single-use and expires after ten minutes. Telegram
requires an HTTPS URL for Mini Apps; the same Aurum instance can still remain
available over plain HTTP on the trusted LAN.

Inside Telegram the Mini App behaves like a standalone app: on phones it opens
full screen, Telegram's header and background take Aurum's colours (and follow
the chosen Graphite, Mono Pro or Vibrancy theme), swipe-to-close is disabled while scrolling, Telegram's
native Back button follows in-app navigation, and content stays clear of
Telegram's floating buttons and the device notch. Desktop Telegram keeps the
regular expanded panel.

In the private bot chat, send `-2500 coffee` to prepare an expense or
`+500000 salary` to prepare income. The bot shows the amount, currency and
account first; nothing is written until the confirmation button is pressed.
If the workspace has several accounts, use `/accounts` once to select the
default for quick entry. The choice is remembered. Use the Mini App when a
category, date, currency, split, or transfer must be selected explicitly.

A ready-to-use Caddy setup ships with the repo (`docker-compose.tls.yml` + `Caddyfile`). It gets a Let's Encrypt certificate on first start and renews it by itself:

```bash
# in .env — a real domain pointing at this host
AURUM_DOMAIN=aurum.example.com
AURUM_ALLOWED_HOSTS=aurum.example.com

docker compose -f docker-compose.yml -f docker-compose.tls.yml up -d --build
```

Caddy then owns ports 80 and 443 (80 stays open for the ACME challenge and the HTTPS redirect), the `web` container stops publishing a port of its own, and HSTS is added at the proxy — deliberately there and not in `nginx.conf`, since promising browsers "never use plain HTTP for this host again" is only safe once TLS is actually in front.

If you find a security issue, please open a private report via GitHub's Security tab rather than a public issue.

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Recharts
- **Backend:** FastAPI, SQLAlchemy 2.0 (async), Alembic, Pydantic v2
- **Database:** PostgreSQL
- **Deployment:** Docker Compose (Postgres + FastAPI + nginx-served SPA)

## 🤝 Contributing

Aurum is built in the open, for everyone. Contributions of all kinds are welcome — code, design, documentation, ideas, and bug reports. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get a dev environment running and what a good pull request looks like.

## 📄 License

Aurum is released under the [PolyForm Noncommercial License 1.0.0](LICENSE).

In plain terms: you can read the code, self-host it, modify it, and use it for any personal, educational, or noncommercial purpose, for free, forever. What you can't do is take it (or a modified version of it) and sell it, host it as a paid service for others, or otherwise build a commercial product on top of it. This is **not** an OSI-approved open source license — it's **source-available**. See the [LICENSE](LICENSE) file for the exact terms, and open an [Issue](../../issues) if you have a use case you're not sure is covered.

## ❤️ Support Aurum

Aurum is free and always will be for personal use. If it's helped you get a handle on your money and you'd like to help it keep growing, a donation goes a long way: **[Donate via Lava](https://app.lava.top/782447112?tabId=donate)**.

---

<div align="center">

**If Aurum helps you understand your money better, consider giving it a ⭐ — it genuinely helps the project grow.**

</div>
