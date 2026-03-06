import { reviewCouponForApproval } from "@/lib/ai/agent";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// POST /api/ai/review - AI 쿠폰 승인 검토
export async function POST(request: Request) {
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

  const { coupon_id } = await request.json();
  if (!coupon_id) return errorResponse("coupon_id가 필요합니다");

  // 쿠폰 + 가맹점 정보
  const { data: coupon } = await supabase
    .from("coupons")
    .select(
      `
      *,
      merchants(name, type)
    `
    )
    .eq("id", coupon_id)
    .single();

  if (!coupon) return errorResponse("쿠폰을 찾을 수 없습니다", 404);

  try {
    const review = await reviewCouponForApproval({
      title: coupon.title,
      description: coupon.description,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      total_issuable: coupon.total_issuable,
      merchantName: coupon.merchants?.name || "알 수 없음",
      merchantType: coupon.merchants?.type || "other",
    });

    return successResponse(review);
  } catch {
    return errorResponse("AI 검토 중 오류가 발생했습니다", 500);
  }
}
