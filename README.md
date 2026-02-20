# HB Ecosystem

Production-grade MVP connecting founders, investors, community, and admins. AngelList-style discovery with TEDx-style events.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, TailwindCSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **Hosting:** Vercel

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Environment

Copy `.env.local.example` to `.env.local` and set:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Database

Run migrations in Supabase (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)):

- `supabase/migrations/00001_initial_schema.sql`
- `supabase/migrations/00002_rls_policies.sql`
- `supabase/migrations/00003_storage_and_auth.sql`

### 4. Run

```bash
npm run dev
```

## Features

- **Auth:** Email/password, multi-role onboarding
- **Founders:** Profile, create startups, pitch decks, dashboard
- **Investors:** Profile, recommendations, interest, bookmarks, contact
- **Community:** Profile, explore, follow, RSVP events
- **Admin:** Overview, moderation

## Project Structure

```
app/
  (auth)/login, signup
  (app)/dashboard, explore, startup, admin
  onboarding/
lib/
  supabase/        # Client, server, middleware
  actions/         # Server actions
  auth/
  matching/
components/
  ui/
  dashboards/
  startup/
  event/
  layout/
supabase/migrations/
docs/
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Scalability Roadmap](docs/SCALABILITY_ROADMAP.md)
