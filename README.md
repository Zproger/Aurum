<div align="center">

# Aurum

**See where every dollar comes from. Know where every dollar goes.**

Aurum is a source-available, self-hosted personal finance app for tracking cash flow, net worth, assets, and return projections in one place.

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

## Overview

Aurum is a web app for people who want a clear, day-to-day view of their money. It combines transaction tracking, a monthly dashboard, net worth tracking, reports, and a yield calculator. The project runs as a Docker Compose stack (Postgres + FastAPI backend + nginx-served frontend), so you can run it locally or on your own server.

The screenshots below were captured locally with synthetic demo data (no real personal or financial records).

## Features

### 1. Monthly dashboard with real income, spending, and recent activity

The dashboard shows the selected month at a glance: real income, spending, net result, and savings rate. Below the summary cards, Aurum breaks income and expenses down by category and shows the latest income and expense transactions, so you can see both the totals and the actual records behind them.

![Aurum dashboard showing monthly totals, category breakdowns, and recent income and expense transactions](docs/screenshots/dashboard-overview.png)
*Dashboard for a selected month with summary cards, category breakdowns, and recent transactions (synthetic demo data).*

### 2. Income tracking with a per-day income chart

The Income section keeps income entries separate from expenses. For the selected month, Aurum plots income by day as a bar chart and lists income transactions in the same view, making it easy to spot when money came in and which entries produced the total.

![Aurum income page showing a daily income bar chart and income transaction list](docs/screenshots/income-daily-chart.png)
*Income page with a per-day income chart above the income transaction list (synthetic demo data).*

### 3. Net worth timeline with asset allocation and risk context

The Net Worth page tracks total net worth over time and explains what makes up the number. It combines a net worth chart with allocation by asset class, capital-role summaries (income / neutral / drain), risk allocation, and the list of assets used in the calculation.

![Aurum net worth page showing net worth chart, allocation cards, and asset list](docs/screenshots/net-worth-overview.png)
*Net worth view with timeline, allocation/risk summaries, and tracked assets (synthetic demo data).*

### 4. Spending reports by category

Reports let you analyze transactions over a selected period and rank categories by amount. The category view includes a spending chart and a category ranking, with the matching transactions below it, so you can move from “what cost the most” to the exact records.

![Aurum reports page showing a category spending chart and category ranking](docs/screenshots/reports-category-ranking.png)
*Reports page in category mode, ranking expense categories for the selected period (synthetic demo data).*

### 5. Yield calculator with per-account growth projections

The ROI calculator lets you add deposits with an account name, amount, and annual rate. Aurum calculates the total amount and average rate, then draws a separate capital-growth curve for each account (monthly compounding) so different accounts can be compared on the same projection chart.

![Aurum ROI calculator showing named deposit accounts and separate growth curves](docs/screenshots/roi-account-growth.png)
*ROI page with named accounts and one growth curve per account (synthetic demo data).*

## Getting Started

Aurum ships as three containers — Postgres, a FastAPI backend, and an nginx-served frontend — wired together with Docker Compose.

### Requirements

- [Docker Engine](https://docs.docker.com/engine/install/)
- [Docker Compose plugin](https://docs.docker.com/compose/install/linux/) (`docker compose`)

Check:

```bash
docker --version
docker compose version
```

### Run locally

```bash
git clone https://github.com/Zproger/Aurum.git
cd Aurum
cp .env.example .env
docker compose up -d --build
```

Open [http://localhost:3000](http://localhost:3000).

Before exposing Aurum beyond localhost, edit `.env` and set at least:

- `AURUM_SECRET_KEY` — a long random secret
- `AURUM_POSTGRES_PASSWORD` — a strong database password
- `AURUM_BASIC_AUTH_USER` / `AURUM_BASIC_AUTH_PASSWORD` — login for the web UI when the app is reachable from other devices

The default Compose setup binds the web app to `127.0.0.1:3000` and does not publish Postgres to the host.

### Useful commands

```bash
docker compose logs -f backend   # backend logs / migration errors
docker compose down              # stop containers (data is kept)
docker compose down -v           # stop and delete the database volume
```

## Configuration

See [`.env.example`](.env.example) for the full list of environment variables. Common ones:

| Variable | Purpose |
|---|---|
| `AURUM_SECRET_KEY` | App secret key (change before real use) |
| `AURUM_POSTGRES_PASSWORD` | Postgres password used by DB and backend |
| `AURUM_BASIC_AUTH_USER` / `AURUM_BASIC_AUTH_PASSWORD` | Basic auth for the web UI |
| `AURUM_WEB_PORT` | Local web port (default `3000`) |
| `AURUM_BIND_ADDRESS` | Bind address (`127.0.0.1` by default) |
| `AURUM_DEFAULT_CURRENCY` | Default currency (e.g. `USD`, `RUB`) |
| `AURUM_COINGECKO_API_KEY` | Optional key for Crypto price sync |

Do not commit `.env` or database dumps/backups.

## Data and backups

Aurum stores data in a Postgres Docker volume (`aurum_pgdata`). You can export/import a full app backup from Settings, or create a DB dump:

```bash
docker exec aurum-db-1 pg_dump -U aurum -d aurum --clean --if-exists > aurum_backup.sql
```

Restore:

```bash
cat aurum_backup.sql | docker exec -i aurum-db-1 psql -U aurum -d aurum
```

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts
- Backend: FastAPI, SQLAlchemy, Alembic, Pydantic
- Database: PostgreSQL
- Runtime: Docker Compose, nginx

## License

Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE). Personal, educational, research, and non-commercial use is allowed; commercial use requires a separate agreement.
