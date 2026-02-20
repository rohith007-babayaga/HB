# HB Ecosystem — Architecture

## Overview

Production-grade MVP designed to scale to 1M+ users without major rewrites. Built with Next.js 14 (App Router), Supabase, and Vercel.

## Tech Stack

| Layer        | Technology                 | Rationale                                             |
|-------------|----------------------------|-------------------------------------------------------|
| Frontend    | Next.js 14 (App Router)    | RSC for perf, server actions for mutations            |
| Backend     | Supabase (PostgreSQL)      | Auth, DB, Storage, RLS — single platform              |
| Hosting     | Vercel                     | Edge, ISR, serverless                                 |
| Styling     | TailwindCSS                | Utility-first, fast, consistent                       |
| Auth        | Supabase Auth              | Built-in, RLS-aware                                   |

## Database Design

### Multi-Role Architecture

- `users` — Core user record (synced with Supabase Auth)
- `user_roles` — Multiple roles per user: founder, investor, community, admin
- Separate profile tables: `founder_profiles`, `investor_profiles`, `community_profiles`

### Normalization

- Fully normalized schema
- Foreign keys with CASCADE where appropriate
- Indexes on high-read columns (founder_id, industry, stage, visibility)

### Scalability

- Pagination on explore and lists
- Avoid N+1 via batched queries
- Indexes tuned for common filters

## Row Level Security (RLS)

| Table            | Policy Summary                                                                 |
|------------------|-------------------------------------------------------------------------------|
| users            | Read all; update own; admin can update any                                   |
| user_roles       | Read own; insert own (onboarding); admin manages all                         |
| founder_profiles | Read all; founders insert/update own                                         |
| investor_profiles| Read all; investors insert/update own                                        |
| community_profiles | Read all; community users insert/update own                               |
| startups         | Public startups readable; founders CRUD own; admins full access              |
| interests        | Investors insert; founders view on their startups; investors remove own      |
| bookmarks/follows| Users CRUD own rows only                                                     |
| contact_requests | Investors insert; founders update status on their startups                   |
| events           | Read all; authenticated create; creators/admins update; admins delete        |
| event_rsvps      | Users CRUD own RSVPs only                                                    |

## Application Structure

```
app/
  (auth)/          # Login, signup — public
  (app)/           # Protected app shell
    dashboard/
    explore/
    startup/[id]/
    admin/
  onboarding/      # Post-signup role selection
```

- **Server Components** — Default for data fetching
- **Server Actions** — Mutations: createStartup, expressInterest, followStartup, etc.
- **Client Components** — Forms, interactive UI, actions

## Matching System (MVP)

- Rule-based: investor preferences vs startup industry/stage
- `getRecommendedStartups(userId)` — utility in `lib/matching/recommendations.ts`
- Designed for swap to ML later via same interface

## Scalability Paths

### 100K Users

- Supabase free tier + optimized queries
- Vercel serverless + CDN
- Pagination and indexed queries

### 1M Users

- Supabase Pro (connection pooling, read replicas)
- Redis for sessions and hot data
- Background job queue (e.g., Inngest) for emails, analytics
- Optional move of heavy workloads to dedicated services

### Payments (Stripe)

- Add Stripe SDK, webhooks
- `subscriptions` and `payments` tables
- Server actions for checkout and portal

### AI Features

- AI pitch scoring: new `pitch_scores` table + background job
- Investor scoring: preference-based or ML model behind same API
