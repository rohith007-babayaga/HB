# 12-Month Scalability Roadmap

## Months 1–3: MVP & Validation

- Launch MVP on free tiers
- Monitor Supabase usage (connections, storage, bandwidth)
- Add basic analytics (e.g., Vercel Analytics)
- Ensure pagination and indexes are in place

## Months 4–6: Growth (10K–50K users)

- **Supabase Pro** if needed (connection pooling, more connections)
- **Redis** for session caching (Upstash Redis on Vercel edge)
- **Background jobs**: Inngest or Trigger.dev for:
  - Welcome / transactional emails
  - Periodic analytics aggregation
- **Optimizations**:
  - Lazy load heavy data
  - ISR or cached pages where appropriate
  - Secure signed URLs for private pitch decks

## Months 7–9: Scale (50K–200K users)

- **Stripe integration**:
  - Premium subscriptions for founders
  - Startup boost/featured listings
- **Event ticketing**:
  - Extend Events and EventRSVPs
  - Integrate Stripe Checkout for paid tickets
- **AI pitch scoring**:
  - New `pitch_scores` table
  - Background job calling OpenAI/Claude
  - Replace rule-based scoring with AI

## Months 10–12: Enterprise (200K–1M users)

- **Microservices**:
  - Move heavy workloads (recommendations, AI, analytics) to dedicated services
  - Keep Next.js + Supabase as core app
- **Read replicas**:
  - Supabase read replicas for reporting/analytics
  - Separate read/write paths in app
- **CDN & edge**:
  - Static assets and heavy pages on edge
  - Use Vercel Edge Config for feature flags
- **Monitoring**:
  - Sentry for errors
  - Supabase dashboard + custom dashboards for DB perf

## Feature Additions (Ordered)

1. **Payments** — Stripe, subscriptions, boost
2. **Ticketing** — Event tickets, Stripe Checkout
3. **AI scoring** — Pitch and investor fit scores
4. **Redis** — Sessions and hot cache
5. **Background jobs** — Emails, async processing
6. **Microservices** — Only if core stack limits hit
