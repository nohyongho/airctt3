import { NextRequest } from "next/server";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/stores - 매장 목록 조회
export async function GET(request: NextRequest) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const category = searchParams.get("category");
  const limit = parseInt(searchParams.get("limit") || "20");

  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("stores")
    .select(
      `
      *,
      merchants(name, type),
      store_media(url, type, sort_order),
      coupons(id, title, discount_type, discount_value, valid_to)
    `
    )
    .eq("is_active", true)
    .limit(limit);

  if (category) {
    query = query.eq("merchants.type", category);
  }

  const { data, error: dbError } = await query.order("created_at", {
    ascending: false,
  });

  if (dbError) return errorResponse(dbError.message);

  // 위치 기반 정렬
  if (lat && lng) {
    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);

    const sorted = (data || [])
      .map((store) => ({
        ...store,
        distance: store.lat && store.lng
          ? calculateDistance(userLat, userLng, store.lat, store.lng)
          : null,
      }))
      .sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));

    return successResponse(sorted);
  }

  return successResponse(data);
}

function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
