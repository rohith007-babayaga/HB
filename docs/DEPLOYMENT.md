# Deployment Guide — Vercel + Supabase

## Prerequisites

- Node.js 18+
- GitHub account
- Vercel account
- Supabase account

## 0. Push to GitHub

### Create a new repository on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Create a new repo (e.g. `hb-ecosystem`) – **do not** add README, .gitignore, or license
3. Copy the repo URL (e.g. `https://github.com/YOUR_USERNAME/hb-ecosystem.git`)

### Push your code

```bash
cd c:\Users\milky\OneDrive\Desktop\HB
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your GitHub username and repo name.

## 1. Supabase Setup

### Create project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Save **Project URL** and **anon key** (Settings → API)

### Run migrations

1. Install Supabase CLI: `npm i -g supabase`
2. Link: `supabase link --project-ref YOUR_PROJECT_REF`
3. Push schema: `supabase db push`

Or run SQL manually:

1. Supabase Dashboard → SQL Editor
2. Copy and run each file in order:
   - `supabase/migrations/00001_initial_schema.sql`
   - `supabase/migrations/00002_rls_policies.sql`
   - `supabase/migrations/00003_storage_and_auth.sql`
   - `supabase/migrations/00004_startup_media_and_investor_access.sql`

### Auth

1. Supabase Dashboard → Authentication → Providers
2. Enable Email (default)
3. Optional: configure redirect URLs for your Vercel domain

### Storage

1. Storage bucket `pitch-decks` is created by migration
2. Confirm policies are applied (RLS)

## 2. Environment Variables

Create `.env.local` (development):

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 3. Vercel Deployment

### Deploy

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → Import project
3. Connect repo and configure:
   - Framework: Next.js
   - Root directory: `.`
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy

### Post-deploy

1. Supabase → Authentication → URL Configuration:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/**`
2. Verify auth and RLS

## 4. Creating First Admin

Admin users must be created via SQL:

```sql
-- After user signs up, add admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('USER_UUID_HERE', 'admin');
```

Replace `USER_UUID_HERE` with the user's ID from Supabase Auth.

## Free Tier Limits

| Service  | Free Tier                         |
|----------|-----------------------------------|
| Supabase | 500MB DB, 1GB storage, 50K MAU   |
| Vercel   | 100GB bandwidth, serverless      |
| Total    | Sufficient for MVP and early use |
