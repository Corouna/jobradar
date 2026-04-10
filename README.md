# JobRadar

Personal job scanning dashboard for a Senior Software Engineer. Aggregates fresh remote job postings from multiple free APIs, deduplicates them, and presents everything in a minimal Next.js dashboard. Scanning is triggered manually from the UI.

---

## How it works

On each scan, JobRadar pulls from 6 sources in parallel:

| Source | Type | Limit |
|---|---|---|
| JSearch (RapidAPI) | LinkedIn + Indeed aggregator | 200 req/month |
| LinkedIn via Jobs API (RapidAPI) | LinkedIn direct | 50 req/month |
| Jobicy | Remote jobs board | Free, no key needed |
| Remotive | Remote jobs board | Free, no key needed |
| RemoteOK | Remote jobs board | Free, no key needed |
| Arbeitnow | Remote jobs board | Free, no key needed |

Jobs are filtered to relevant senior frontend/fullstack/software engineer roles, deduplicated by URL, and saved to Supabase. Companies where you already have a pending application (Applied / Interview) are skipped automatically.

---

## Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) account (free tier)
- [RapidAPI](https://rapidapi.com) account with subscriptions to:
  - [JSearch](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)
  - [Jobs API](https://rapidapi.com/Pat92/api/jobs-api14)
- [Vercel](https://vercel.com) account (free tier)

---

## Local Setup

**1. Clone and install dependencies**

```bash
git clone https://github.com/your-username/jobradar.git
cd jobradar
npm install
```

**2. Copy the env example and fill in your values**

```bash
cp .env.local.example .env.local
```

**3. Run the dev server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Setup

1. Create a new project at [supabase.com/dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor → New query**
3. Paste the contents of `supabase/schema.sql` and run it
4. Go to **Project Settings → API** to get your keys

---

## Environment Variables

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → `anon public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` key |
| `RAPID_API_KEY` | RapidAPI → Account → Security → API Key |
| `SCAN_SECRET` | Any random string — used to protect the `/api/scan` endpoint |
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) → API Keys (reserved for future use) |

---

## Vercel Deployment

1. Push your repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo
3. Add all environment variables from the table above
4. Click **Deploy** — Vercel gives you a URL like `https://jobradar.vercel.app`

Every `git push` to `main` triggers an automatic redeploy.

---

## GitHub Actions (Manual Trigger)

The workflow at `.github/workflows/scan.yml` can be used to trigger a scan remotely. It is **not scheduled** — runs on manual dispatch only from the Actions tab.

Add these secrets to your repo (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `JOBRADAR_SCAN_URL` | `https://your-vercel-url.vercel.app/api/scan` |
| `SCAN_SECRET` | Same value as your `SCAN_SECRET` env var |

---

## Using the Dashboard

- **Scan Now** — fetch fresh jobs from all sources and save new ones
- **API rate limit badges** — shown after each scan (JSearch and LinkedIn), so you know how many requests remain this month
- **Filter bar** — filter by status (New / Apply / Applied / Interview / Offer / Rejected)
- **Status dropdown** on each card — update as you progress through applications
- **View posting** link — opens the original job listing in a new tab

---

## Setup Order (TL;DR)

1. Create Supabase project → run schema SQL → copy keys
2. Subscribe to JSearch and Jobs API on RapidAPI → copy API key
3. Fill in `.env.local` → `npm run dev` to verify locally
4. Push to GitHub → deploy on Vercel → add env vars on Vercel
5. Open your Vercel URL → hit **Scan Now** to verify end-to-end
