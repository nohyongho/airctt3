// ============================================================
// AIRCTT2 Core Types
// ============================================================

// --- User & Auth ---
export type UserRole = "consumer" | "merchant" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

// --- Merchant ---
export type MerchantType =
  | "restaurant"
  | "retail"
  | "culture"
  | "service"
  | "other";

export interface Merchant {
  id: string;
  name: string;
  type: MerchantType;
  homepage_url: string | null;
  is_active: boolean;
  created_at: string;
}

// --- Store ---
export interface Store {
  id: string;
  merchant_id: string;
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  hero_image_url: string | null;
  promo_video_url: string | null;
  radius_meters: number;
  is_active: boolean;
  created_at: string;
}

// --- Coupon ---
export type DiscountType = "percent" | "amount";
export type CouponStatus = "active" | "used" | "expired" | "cancelled";
export type ApprovalStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED";

export interface Coupon {
  id: string;
  merchant_id: string;
  store_id: string | null;
  title: string;
  description: string | null;
  discount_type: DiscountType;
  discount_value: number;
  valid_from: string;
  valid_to: string;
  total_issuable: number;
  per_user_limit: number;
  radius_km: number;
  is_active: boolean;
  approval_status: ApprovalStatus;
  created_at: string;
}

export interface CouponIssue {
  id: string;
  coupon_id: string;
  user_id: string;
  code: string;
  status: CouponStatus;
  issued_at: string;
  expires_at: string | null;
  coupon?: Coupon;
}

// --- Wallet ---
export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  type: "earn" | "spend" | "refund" | "bonus";
  amount: number;
  balance_after: number;
  description: string;
  created_at: string;
}

// --- Order ---
export type OrderStatus =
  | "pending"
  | "paid"
  | "preparing"
  | "completed"
  | "cancelled";

export interface Order {
  id: string;
  user_id: string;
  store_id: string;
  status: OrderStatus;
  total_amount: number;
  discount_amount: number;
  final_amount: number;
  created_at: string;
}

// --- AI ---
export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AIRecommendation {
  coupon_id: string;
  score: number;
  reason: string;
  coupon: Coupon;
}

// --- API Response ---
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
