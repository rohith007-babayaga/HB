-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Each policy is documented with its purpose
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.founder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;

-- Helper: Check if user has admin role
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = is_admin.user_id AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper: Check if user has founder role
CREATE OR REPLACE FUNCTION public.is_founder(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = is_founder.user_id AND role = 'founder'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper: Check if user has investor role
CREATE OR REPLACE FUNCTION public.is_investor(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = is_investor.user_id AND role = 'investor'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- USERS
-- Users can read all users (for display), edit only themselves
-- Admin can edit any user
-- ============================================================
CREATE POLICY "Users are viewable by authenticated users"
  ON public.users FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own row (on signup)"
  ON public.users FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can update any user"
  ON public.users FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- ============================================================
-- USER_ROLES
-- Users can read their own roles; only system/admin can modify
-- ============================================================
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own roles (during onboarding)"
  ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage any roles"
  ON public.user_roles FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- ============================================================
-- FOUNDER_PROFILES
-- Founders edit only their own profile
-- ============================================================
CREATE POLICY "Founder profiles are viewable by authenticated users"
  ON public.founder_profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Founders can insert own profile"
  ON public.founder_profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_founder(auth.uid()));

CREATE POLICY "Founders can update own profile"
  ON public.founder_profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- INVESTOR_PROFILES
-- Investors edit only their own profile
-- ============================================================
CREATE POLICY "Investor profiles are viewable by authenticated users"
  ON public.investor_profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Investors can insert own profile"
  ON public.investor_profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_investor(auth.uid()));

CREATE POLICY "Investors can update own profile"
  ON public.investor_profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- COMMUNITY_PROFILES
-- Community users edit only their own profile
-- ============================================================
CREATE POLICY "Community profiles are viewable by authenticated users"
  ON public.community_profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Community users can insert own profile"
  ON public.community_profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Community users can update own profile"
  ON public.community_profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- STARTUPS
-- Founders CRUD own startups
-- Public startups: readable by all authenticated
-- Private startups: readable only by founder + admin
-- Investors and community: read-only access
-- ============================================================
CREATE POLICY "Public startups are viewable by authenticated users"
  ON public.startups FOR SELECT TO authenticated
  USING (visibility = 'public');

CREATE POLICY "Founders can view own private startups"
  ON public.startups FOR SELECT TO authenticated
  USING (founder_id = auth.uid());

CREATE POLICY "Admins can view all startups"
  ON public.startups FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Founders can insert own startups"
  ON public.startups FOR INSERT TO authenticated
  WITH CHECK (founder_id = auth.uid() AND public.is_founder(auth.uid()));

CREATE POLICY "Founders can update own startups"
  ON public.startups FOR UPDATE TO authenticated
  USING (founder_id = auth.uid())
  WITH CHECK (founder_id = auth.uid());

CREATE POLICY "Founders can delete own startups"
  ON public.startups FOR DELETE TO authenticated
  USING (founder_id = auth.uid());

CREATE POLICY "Admins can manage all startups"
  ON public.startups FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- ============================================================
-- INTERESTS (investment interest from investors)
-- Only investors can express interest; founders can view
-- ============================================================
CREATE POLICY "Users can view interests on startups they own or created"
  ON public.interests FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.startups WHERE startups.id = interests.startup_id AND startups.founder_id = auth.uid())
    OR investor_id = auth.uid()
  );

CREATE POLICY "Investors can insert interest"
  ON public.interests FOR INSERT TO authenticated
  WITH CHECK (investor_id = auth.uid() AND public.is_investor(auth.uid()));

CREATE POLICY "Investors can delete own interest"
  ON public.interests FOR DELETE TO authenticated
  USING (investor_id = auth.uid());

-- ============================================================
-- BOOKMARKS
-- Users can manage only their own bookmarks
-- ============================================================
CREATE POLICY "Users can view own bookmarks"
  ON public.bookmarks FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own bookmarks"
  ON public.bookmarks FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own bookmarks"
  ON public.bookmarks FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ============================================================
-- FOLLOWS
-- Users can manage only their own follows
-- ============================================================
CREATE POLICY "Users can view own follows"
  ON public.follows FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own follows"
  ON public.follows FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own follows"
  ON public.follows FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ============================================================
-- CONTACT_REQUESTS
-- Investors create; founders manage; both can view relevant
-- ============================================================
CREATE POLICY "Founders can view contact requests for their startups"
  ON public.contact_requests FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.startups WHERE startups.id = contact_requests.startup_id AND startups.founder_id = auth.uid())
    OR investor_id = auth.uid()
  );

CREATE POLICY "Investors can create contact request"
  ON public.contact_requests FOR INSERT TO authenticated
  WITH CHECK (investor_id = auth.uid() AND public.is_investor(auth.uid()));

CREATE POLICY "Founders can update contact request status"
  ON public.contact_requests FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.startups WHERE startups.id = contact_requests.startup_id AND startups.founder_id = auth.uid())
  );

-- ============================================================
-- EVENTS
-- All authenticated can view; admins/create_by can manage
-- ============================================================
CREATE POLICY "Events are viewable by authenticated users"
  ON public.events FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can create events"
  ON public.events FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid() OR created_by IS NULL);

CREATE POLICY "Event creators and admins can update events"
  ON public.events FOR UPDATE TO authenticated
  USING (created_by = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete events"
  ON public.events FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- ============================================================
-- EVENT_RSVPS
-- Users manage only their own RSVPs
-- ============================================================
CREATE POLICY "Users can view own RSVPs"
  ON public.event_rsvps FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own RSVP"
  ON public.event_rsvps FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own RSVP"
  ON public.event_rsvps FOR DELETE TO authenticated
  USING (user_id = auth.uid());
