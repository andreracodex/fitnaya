export type UserRole = 'super_admin' | 'owner' | 'staff' | 'trainer' | 'member';

export interface UserProfile {
  id: string;
  tenant_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  role: UserRole;
  referral_code: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  expires_in_seconds: number;
  user: UserProfile;
}

export interface TenantConfig {
  tenant_id: string;
  slug: string;
  gym_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  secondary_color: string;
  tax_percent: string;
  service_fee_idr: number;
  feature_flags: Record<string, boolean>;
}

export interface MembershipPlan {
  id: string;
  name: string;
  description: string | null;
  duration_days: number;
  price_idr: number;
  max_members: number;
  freeze_fee_idr: number;
  max_freeze_days: number;
  is_all_branch: boolean;
}

export interface MemberDashboard {
  active_subscription: {
    id: string;
    plan_id: string;
    plan_name: string;
    qr_token: string;
    start_date: string;
    end_date: string;
    auto_renew: boolean;
    status: string;
  } | null;
  remaining_days: number;
  pt_remaining_sessions: number;
  loyalty_points: number;
}

export interface ClassSchedule {
  id: string;
  title: string;
  instructor_name: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  booked_count: number;
}

export interface SaasPlan {
  id: string;
  name: string;
  price_idr: number;
  max_branches: number;
  max_members: number | null;
  feature_flags: Record<string, boolean>;
  is_active: boolean;
  created_at: string;
}

export interface HeroSlide {
  hours: string;
  kcal: string;
  poses: string;
  sets: string;
}

export interface LandingHeroConfig {
  line1_before: string;
  line1_accent: string;
  line1_after: string;
  line2_before: string;
  line2_accent: string;
  line2_after: string;
  image_url: string | null;
  social_count: string;
  social_label: string;
  cta_label: string;
  cta_to: string;
  slides: HeroSlide[];
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface PaginatedEnvelope<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}
