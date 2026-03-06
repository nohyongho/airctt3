import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { analyzeMerchantData } from "@/lib/ai/agent";

// GET /api/merchant/analytics - 가맹점 AI 분석 데이터
export async function GET() {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name")
    .eq("user_id", user.id)
    .single();

  if (!merchant) return errorResponse("가맹점 정보가 없습니다", 403);

  // 쿠폰 통계
  const { count: couponIssued } = await supabase
    .from("coupon_issues")
    .select("*, coupons!inner(merchant_id)", { count: "exact", head: true })
    .eq("coupons.merchant_id", merchant.id);

  const { count: couponUsed } = await supabase
    .from("coupon_issues")
    .select("*, coupons!inner(merchant_id)", { count: "exact", head: true })
    .eq("coupons.merchant_id", merchant.id)
    .eq("status", "used");

  const { count: activeCoupons } = await supabase
    .from("coupons")
    .select("*", { count: "exact", head: true })
    .eq("merchant_id", merchant.id)
    .eq("is_active", true);

  // 매장 수
  const { count: storeCount } = await supabase
    .from("stores")
    .select("*", { count: "exact", head: true })
    .eq("merchant_id", merchant.id)
    .eq("is_active", true);

  return successResponse({
    merchantName: merchant.name,
    activeCoupons: activeCoupons || 0,
    storeCount: storeCount || 0,
    couponIssued: couponIssued || 0,
    couponUsed: couponUsed || 0,
    usageRate:
      couponIssued && couponIssued > 0
        ? Math.round(((couponUsed || 0) / couponIssued) * 100)
        : 0,
  });
}

// POST /api/merchant/analytics - AI 매출 분석 요청
export async function POST(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name")
    .eq("user_id", user.id)
    .single();

  if (!merchant) return errorResponse("가맹점 정보가 없습니다", 403);

  const body = await request.json();

  try {
    const analysis = await analyzeMerchantData({
      merchantName: merchant.name,
      period: body.period || "최근 30일",
      totalRevenue: body.totalRevenue || 0,
      couponUsed: body.couponUsed || 0,
      couponIssued: body.couponIssued || 0,
      topProducts: body.topProducts || [],
      visitorCount: body.visitorCount || 0,
    });

    return successResponse({ analysis });
  } catch {
    return errorResponse("AI 분석 중 오류가 발생했습니다", 500);
  }
}
