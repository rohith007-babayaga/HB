export type UserRole = 'founder' | 'investor' | 'community' | 'admin';
export type StartupStage = 'idea' | 'pre_seed' | 'seed' | 'series_a';
export type StartupVisibility = 'public' | 'private';
export type EventType = 'marathon' | 'workshop' | 'summit';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: UserRole;
  created_at: string;
}

export interface FounderProfile {
  id: string;
  user_id: string;
  bio: string | null;
  linkedin_url: string | null;
  experience: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvestorProfile {
  id: string;
  user_id: string;
  preferred_industries: string[];
  preferred_stages: StartupStage[];
  investment_min: number | null;
  investment_max: number | null;
  created_at: string;
  updated_at: string;
}

export interface CommunityProfile {
  id: string;
  user_id: string;
  bio: string | null;
  interests: string[];
  created_at: string;
  updated_at: string;
}

export interface Startup {
  id: string;
  founder_id: string;
  name: string;
  industry: string;
  stage: StartupStage;
  description: string | null;
  funding_ask: number | null;
  location: string | null;
  website: string | null;
  pitch_deck_url: string | null;
  images: string[] | null;
  visibility: StartupVisibility;
  created_at: string;
  updated_at: string;
}

export interface Interest {
  id: string;
  startup_id: string;
  investor_id: string;
  created_at: string;
}

export interface Bookmark {
  id: string;
  startup_id: string;
  user_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  startup_id: string;
  user_id: string;
  created_at: string;
}

export interface ContactRequest {
  id: string;
  startup_id: string;
  investor_id: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  type: EventType;
  location: string | null;
  event_date: string;
  description: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventRSVP {
  id: string;
  event_id: string;
  user_id: string;
  created_at: string;
}
