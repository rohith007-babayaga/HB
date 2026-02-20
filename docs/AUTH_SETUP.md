# Auth Setup — Sign In / Sign Up

If sign in or sign up fails, check these Supabase settings.

## 1. Use real credentials

In `.env.local`, replace placeholders with values from [Supabase Dashboard → Settings → API](https://supabase.com/dashboard/project/_/settings/api):

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_public_key
```

## 2. Auth redirect URLs

In [Supabase Dashboard → Authentication → URL Configuration](https://supabase.com/dashboard/project/_/auth/url-configuration):

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** add `http://localhost:3000/**` (or `http://localhost:3000/auth/callback`)

## 3. Email confirmation (optional)

Supabase can require email confirmation before sign in:

- If enabled: users must click the link in the confirmation email.
- To turn it off: Authentication → Providers → Email → **Confirm email** off.

## 4. Auth providers

Authentication → Providers → ensure **Email** is enabled.
