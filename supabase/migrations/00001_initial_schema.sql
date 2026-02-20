-- ============================================================
-- STARTUP ECOSYSTEM PLATFORM - INITIAL SCHEMA
-- Production-grade, scalable to 1M+ users
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================
CREATE TYPE startup_stage AS ENUM ('idea', 'pre_seed', 'seed', 'series_a');
CREATE TYPE startup_visibility AS ENUM ('public', 'private');
CREATE TYPE event_type AS ENUM ('marathon', 'workshop', 'summit');
CREATE TYPE user_role AS ENUM ('founder', 'investor', 'community', 'admin');

-- ============================================================
-- CORE TABLES
-- ============================================================

-- Users: extends Supabase auth.users, stores platform-specific data
-- Note: id syncs with auth.users.id for RLS consistency
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- UserRoles: multi-role architecture (one user, many roles)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- ============================================================
-- PROFILE TABLES (one per role type)
-- ============================================================

CREATE TABLE public.founder_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  bio TEXT,
  linkedin_url TEXT,
  experience TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.investor_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  preferred_industries TEXT[] DEFAULT '{}',
  preferred_stages startup_stage[] DEFAULT '{}',
  investment_min DECIMAL(15, 2),
  investment_max DECIMAL(15, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.community_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  bio TEXT,
  interests TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STARTUP & ENGAGEMENT
-- ============================================================

CREATE TABLE public.startups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  founder_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  stage startup_stage NOT NULL,
  description TEXT,
  funding_ask DECIMAL(15, 2),
  location TEXT,
  website TEXT,
  pitch_deck_url TEXT,
  visibility startup_visibility NOT NULL DEFAULT 'public',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Interests: investors expressing investment interest
CREATE TABLE public.interests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  investor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, investor_id)
);

-- Bookmarks: save startups (investors + community)
CREATE TABLE public.bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, user_id)
);

-- Follows: community follows startups
CREATE TABLE public.follows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, user_id)
);

-- ContactRequests: investors requesting contact with founders
CREATE TABLE public.contact_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  investor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, accepted, declined
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(startup_id, investor_id)
);

-- ============================================================
-- EVENTS (foundation for ticketing/sponsors later)
-- ============================================================

CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type event_type NOT NULL,
  location TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  description TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.event_rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- ============================================================
-- INDEXES (optimized for scale)
-- ============================================================

CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);
CREATE INDEX idx_founder_profiles_user_id ON public.founder_profiles(user_id);
CREATE INDEX idx_investor_profiles_user_id ON public.investor_profiles(user_id);
CREATE INDEX idx_community_profiles_user_id ON public.community_profiles(user_id);

CREATE INDEX idx_startups_founder_id ON public.startups(founder_id);
CREATE INDEX idx_startups_industry ON public.startups(industry);
CREATE INDEX idx_startups_stage ON public.startups(stage);
CREATE INDEX idx_startups_visibility ON public.startups(visibility);
CREATE INDEX idx_startups_created_at ON public.startups(created_at DESC);
CREATE INDEX idx_startups_funding_ask ON public.startups(funding_ask) WHERE funding_ask IS NOT NULL;

CREATE INDEX idx_interests_startup_id ON public.interests(startup_id);
CREATE INDEX idx_interests_investor_id ON public.interests(investor_id);
CREATE INDEX idx_bookmarks_user_id ON public.bookmarks(user_id);
CREATE INDEX idx_bookmarks_startup_id ON public.bookmarks(startup_id);
CREATE INDEX idx_follows_user_id ON public.follows(user_id);
CREATE INDEX idx_follows_startup_id ON public.follows(startup_id);
CREATE INDEX idx_contact_requests_startup_id ON public.contact_requests(startup_id);
CREATE INDEX idx_contact_requests_investor_id ON public.contact_requests(investor_id);

CREATE INDEX idx_events_event_date ON public.events(event_date);
CREATE INDEX idx_events_type ON public.events(type);
CREATE INDEX idx_event_rsvps_event_id ON public.event_rsvps(event_id);
CREATE INDEX idx_event_rsvps_user_id ON public.event_rsvps(user_id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_users_updated_at
  BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
CREATE TRIGGER set_founder_profiles_updated_at
  BEFORE UPDATE ON public.founder_profiles FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
CREATE TRIGGER set_investor_profiles_updated_at
  BEFORE UPDATE ON public.investor_profiles FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
CREATE TRIGGER set_community_profiles_updated_at
  BEFORE UPDATE ON public.community_profiles FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
CREATE TRIGGER set_startups_updated_at
  BEFORE UPDATE ON public.startups FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
CREATE TRIGGER set_contact_requests_updated_at
  BEFORE UPDATE ON public.contact_requests FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
CREATE TRIGGER set_events_updated_at
  BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
