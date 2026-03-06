import { NextRequest } from "next/server";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/coupons - 사용 가능한 쿠폰 목록
export async function GET(request: NextRequest) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const limit = parseInt(searchParams.get("limit") || "20");

  const supabase = await createServerSupabaseClient();

  // 위치 기반 조회 (RPC) 또는 일반 조회
  if (lat && lng) {
    const { data, error: dbError } = await supabase.rpc(
      "get_nearby_coupons_v2",
      {
        user_lat: parseFloat(lat),
        user_lng: parseFloat(lng),
        radius_km: 5,
        max_count: limit,
      }
    );

    if (dbError) return errorResponse(dbError.message);
    return successResponse(data);
  }

  // 일반 쿠폰 목록
  const { data, error: dbError } = await supabase
    .from("coupons")
    .select(
      `
      *,
      stores(name, address, lat, lng, hero_image_url)
    `
    )
    .eq("is_active", true)
    .eq("approval_status", "APPROVED")
    .gte("valid_to", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(limit);

  if (dbError) return errorResponse(dbError.message);
  return successResponse(data);
}

// POST /api/coupons - 쿠폰 획득
export async function POST(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const { coupon_id } = await request.json();

  if (!coupon_id) {
    return errorResponse("coupon_id is required");
  }

  const supabase = await createServerSupabaseClient();

  // 쿠폰 유효성 확인
  const { data: coupon, error: couponError } = await supabase
    .from("coupons")
    .select("*")
    .eq("id", coupon_id)
    .eq("is_active", true)
    .single();

  if (couponError || !coupon) {
    return errorResponse("Coupon not found or inactive", 404);
  }

  // 유효기간 확인
  const now = new Date();
  if (new Date(coupon.valid_to) < now) {
    return errorResponse("Coupon has expired");
  }

  // 사용자별 발급 제한 확인
  const { count } = await supabase
    .from("coupon_issues")
    .select("*", { count: "exact", head: true })
    .eq("coupon_id", coupon_id)
    .eq("user_id", user.id)
    .in("status", ["active", "used"]);

  if ((count || 0) >= coupon.per_user_limit) {
    return errorResponse("이미 최대 수량만큼 발급받았습니다");
  }

  // 총 발급량 확인
  const { count: totalIssued } = await supabase
    .from("coupon_issues")
    .select("*", { count: "exact", head: true })
    .eq("coupon_id", coupon_id);

  if ((totalIssued || 0) >= coupon.total_issuable) {
    return errorResponse("쿠폰이 모두 소진되었습니다");
  }

  // 쿠폰 코드 생성
  const code = generateCouponCode();

  // 쿠폰 발급
  const { data: issue, error: issueError } = await supabase
    .from("coupon_issues")
    .insert({
      coupon_id,
      user_id: user.id, // 서버에서 인증된 사용자 ID 사용
      code,
      status: "active",
      expires_at: coupon.valid_to,
    })
    .select()
    .single();

  if (issueError) {
    return errorResponse(issueError.message);
  }

  return successResponse(issue, 201);
}

function generateCouponCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
