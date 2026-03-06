import { recommendCoupons } from "@/lib/ai/agent";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const { preferences } = await request.json();

  // 사용 가능한 쿠폰 조회
  const supabase = await createServerSupabaseClient();
  const { data: coupons, error: dbError } = await supabase
    .from("coupons")
    .select("id, title, store_id, discount_type, discount_value, radius_km")
    .eq("is_active", true)
    .eq("approval_status", "APPROVED")
    .gte("valid_to", new Date().toISOString())
    .limit(20);

  if (dbError) {
    return errorResponse("Failed to fetch coupons");
  }

  const formattedCoupons = (coupons || []).map((c) => ({
    id: c.id,
    title: c.title,
    store: c.store_id || "unknown",
    discount:
      c.discount_type === "percent"
        ? `${c.discount_value}%`
        : `${c.discount_value}원`,
    category: "general",
    distance: undefined,
  }));

  const recommendations = await recommendCoupons(
    preferences || {},
    formattedCoupons
  );

  return successResponse(recommendations);
}
