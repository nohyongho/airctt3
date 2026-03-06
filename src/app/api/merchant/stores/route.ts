import { NextRequest } from "next/server";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/merchant/stores - 내 매장 목록
export async function GET(request: NextRequest) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!merchant) return errorResponse("가맹점 정보가 없습니다", 403);

  const { data, error: dbError } = await supabase
    .from("stores")
    .select(
      `
      *,
      store_media(url, type, sort_order),
      coupons(id, title, is_active, approval_status)
    `
    )
    .eq("merchant_id", merchant.id)
    .order("created_at", { ascending: false });

  if (dbError) return errorResponse(dbError.message);
  return successResponse(data);
}

// POST /api/merchant/stores - 매장 등록
export async function POST(request: Request) {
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

  if (!body.name || !body.address) {
    return errorResponse("매장명과 주소는 필수입니다");
  }

  const { data: store, error: createError } = await supabase
    .from("stores")
    .insert({
      merchant_id: merchant.id,
      name: body.name,
      address: body.address,
      lat: body.lat || null,
      lng: body.lng || null,
      phone: body.phone || null,
      hero_image_url: body.hero_image_url || null,
      promo_video_url: body.promo_video_url || null,
      radius_meters: body.radius_meters || 500,
      is_active: true,
    })
    .select()
    .single();

  if (createError) return errorResponse(createError.message);
  return successResponse(store, 201);
}

// PUT /api/merchant/stores - 매장 정보 수정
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
  if (!body.id) return errorResponse("매장 ID가 필요합니다");

  // 소유권 확인
  const { data: existing } = await supabase
    .from("stores")
    .select("id")
    .eq("id", body.id)
    .eq("merchant_id", merchant.id)
    .single();

  if (!existing) return errorResponse("매장을 찾을 수 없습니다", 404);

  const allowedFields = [
    "name",
    "address",
    "lat",
    "lng",
    "phone",
    "hero_image_url",
    "promo_video_url",
    "radius_meters",
    "is_active",
  ];

  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  const { data: updated, error: updateError } = await supabase
    .from("stores")
    .update(updates)
    .eq("id", body.id)
    .select()
    .single();

  if (updateError) return errorResponse(updateError.message);
  return successResponse(updated);
}
