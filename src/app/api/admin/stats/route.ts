import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/admin/stats - 플랫폼 통계
export async function GET() {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  // 관리자 권한 확인
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return errorResponse("관리자 권한이 필요합니다", 403);
  }

  // 병렬로 통계 조회
  const [
    { count: totalUsers },
    { count: totalMerchants },
    { count: totalCoupons },
    { count: pendingCoupons },
    { count: totalStores },
    { count: activeCoupons },
    { count: totalIssued },
    { count: totalUsed },
  ] = await Promise.all([
    supabase
      .from("user_profiles")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("merchants")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("coupons").select("*", { count: "exact", head: true }),
    supabase
      .from("coupons")
      .select("*", { count: "exact", head: true })
      .eq("approval_status", "PENDING_APPROVAL"),
    supabase
      .from("stores")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("coupons")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true)
      .eq("approval_status", "APPROVED"),
    supabase
      .from("coupon_issues")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("coupon_issues")
      .select("*", { count: "exact", head: true })
      .eq("status", "used"),
  ]);

  return successResponse({
    users: {
      total: totalUsers || 0,
    },
    merchants: {
      total: totalMerchants || 0,
      stores: totalStores || 0,
    },
    coupons: {
      total: totalCoupons || 0,
      active: activeCoupons || 0,
      pending: pendingCoupons || 0,
      issued: totalIssued || 0,
      used: totalUsed || 0,
      usageRate:
        totalIssued && totalIssued > 0
          ? Math.round(((totalUsed || 0) / totalIssued) * 100)
          : 0,
    },
  });
}
