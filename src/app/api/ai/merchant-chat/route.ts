import { streamMerchantChat } from "@/lib/ai/agent";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createTextStreamResponse } from "ai";

export async function POST(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  // 가맹점 확인
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name")
    .eq("user_id", user.id)
    .single();

  if (!merchant) {
    return new Response(JSON.stringify({ error: "가맹점 정보가 없습니다" }), {
      status: 403,
    });
  }

  const { messages } = await request.json();

  if (!messages || !Array.isArray(messages)) {
    return new Response(JSON.stringify({ error: "messages required" }), {
      status: 400,
    });
  }

  // 가맹점 통계 가져오기
  const { count: activeCoupons } = await supabase
    .from("coupons")
    .select("*", { count: "exact", head: true })
    .eq("merchant_id", merchant.id)
    .eq("is_active", true);

  const { count: storeCount } = await supabase
    .from("stores")
    .select("*", { count: "exact", head: true })
    .eq("merchant_id", merchant.id);

  const result = await streamMerchantChat(messages, {
    merchantName: merchant.name,
    activeCoupons: activeCoupons || 0,
    storeCount: storeCount || 0,
  });

  return createTextStreamResponse({
    textStream: result.textStream,
  });
}
