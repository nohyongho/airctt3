import { NextRequest } from "next/server";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/admin/coupons - 승인 대기 쿠폰 목록
export async function GET(request: NextRequest) {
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

  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get("status") || "PENDING_APPROVAL";
  const limit = parseInt(searchParams.get("limit") || "50");

  const { data, error: dbError } = await supabase
    .from("coupons")
    .select(
      `
      *,
      merchants(name, type),
      stores(name, address)
    `
    )
    .eq("approval_status", status)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (dbError) return errorResponse(dbError.message);
  return successResponse(data);
}

// PUT /api/admin/coupons - 쿠폰 승인/거절
export async function PUT(request: Request) {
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

  const { coupon_id, action, reason } = await request.json();

  if (!coupon_id || !action) {
    return errorResponse("coupon_id와 action이 필요합니다");
  }

  if (!["APPROVED", "REJECTED"].includes(action)) {
    return errorResponse("action은 APPROVED 또는 REJECTED여야 합니다");
  }

  const updates: Record<string, unknown> = {
    approval_status: action,
    approved_by: user.id,
    approved_at: new Date().toISOString(),
  };

  if (action === "REJECTED" && reason) {
    updates.rejection_reason = reason;
  }

  const { data: updated, error: updateError } = await supabase
    .from("coupons")
    .update(updates)
    .eq("id", coupon_id)
    .select()
    .single();

  if (updateError) return errorResponse(updateError.message);
  return successResponse(updated);
}
