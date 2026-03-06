import { NextRequest } from "next/server";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/merchant/coupons - 내 가맹점 쿠폰 목록
export async function GET(request: NextRequest) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  // 사용자의 가맹점 확인
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!merchant) {
    return errorResponse("가맹점 정보가 없습니다", 403);
  }

  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get("status"); // DRAFT, PENDING_APPROVAL, APPROVED, REJECTED
  const limit = parseInt(searchParams.get("limit") || "50");

  let query = supabase
    .from("coupons")
    .select(
      `
      *,
      stores(name, address),
      coupon_issues(count)
    `
    )
    .eq("merchant_id", merchant.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (status) {
    query = query.eq("approval_status", status);
  }

  const { data, error: dbError } = await query;

  if (dbError) return errorResponse(dbError.message);
  return successResponse(data);
}

// POST /api/merchant/coupons - 새 쿠폰 생성
export async function POST(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  // 사용자의 가맹점 확인
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!merchant) {
    return errorResponse("가맹점 정보가 없습니다", 403);
  }

  const body = await request.json();

  // 필수 필드 검증
  const required = ["title", "discount_type", "discount_value", "valid_from", "valid_to"];
  for (const field of required) {
    if (!body[field]) {
      return errorResponse(`${field} 필드는 필수입니다`);
    }
  }

  // 할인 값 검증
  if (body.discount_type === "percent" && (body.discount_value < 1 || body.discount_value > 100)) {
    return errorResponse("퍼센트 할인은 1~100 사이여야 합니다");
  }

  if (body.discount_type === "amount" && body.discount_value < 100) {
    return errorResponse("금액 할인은 100원 이상이어야 합니다");
  }

  // 날짜 검증
  if (new Date(body.valid_to) <= new Date(body.valid_from)) {
    return errorResponse("종료일은 시작일 이후여야 합니다");
  }

  // store_id가 있으면 소유권 확인
  if (body.store_id) {
    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("id", body.store_id)
      .eq("merchant_id", merchant.id)
      .single();

    if (!store) {
      return errorResponse("해당 매장에 대한 권한이 없습니다", 403);
    }
  }

  const { data: coupon, error: createError } = await supabase
    .from("coupons")
    .insert({
      merchant_id: merchant.id,
      store_id: body.store_id || null,
      title: body.title,
      description: body.description || null,
      discount_type: body.discount_type,
      discount_value: body.discount_value,
      valid_from: body.valid_from,
      valid_to: body.valid_to,
      total_issuable: body.total_issuable || 100,
      per_user_limit: body.per_user_limit || 1,
      radius_km: body.radius_km || 5,
      is_active: true,
      approval_status: "PENDING_APPROVAL",
    })
    .select()
    .single();

  if (createError) return errorResponse(createError.message);
  return successResponse(coupon, 201);
}

// PUT /api/merchant/coupons - 쿠폰 수정
export async function PUT(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!merchant) return errorResponse("가맹점 정보가 없습니다", 403);

  const body = await request.json();
  if (!body.id) return errorResponse("쿠폰 ID가 필요합니다");

  // 소유권 확인
  const { data: existing } = await supabase
    .from("coupons")
    .select("id, approval_status")
    .eq("id", body.id)
    .eq("merchant_id", merchant.id)
    .single();

  if (!existing) return errorResponse("쿠폰을 찾을 수 없습니다", 404);

  // APPROVED 상태면 일부 필드만 수정 가능
  const allowedFields =
    existing.approval_status === "APPROVED"
      ? ["is_active", "valid_to", "total_issuable"]
      : [
          "title",
          "description",
          "discount_type",
          "discount_value",
          "valid_from",
          "valid_to",
          "total_issuable",
          "per_user_limit",
          "radius_km",
          "store_id",
          "is_active",
        ];

  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  // 수정 시 승인 상태를 PENDING으로 변경 (APPROVED 상태가 아닌 경우)
  if (existing.approval_status !== "APPROVED") {
    updates.approval_status = "PENDING_APPROVAL";
  }

  const { data: updated, error: updateError } = await supabase
    .from("coupons")
    .update(updates)
    .eq("id", body.id)
    .select()
    .single();

  if (updateError) return errorResponse(updateError.message);
  return successResponse(updated);
}

// DELETE /api/merchant/coupons - 쿠폰 비활성화 (소프트 삭제)
export async function DELETE(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!merchant) return errorResponse("가맹점 정보가 없습니다", 403);

  const { id } = await request.json();
  if (!id) return errorResponse("쿠폰 ID가 필요합니다");

  // 소유권 확인 후 비활성화
  const { error: deleteError } = await supabase
    .from("coupons")
    .update({ is_active: false })
    .eq("id", id)
    .eq("merchant_id", merchant.id);

  if (deleteError) return errorResponse(deleteError.message);
  return successResponse({ deleted: true });
}
