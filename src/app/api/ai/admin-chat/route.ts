import { streamAdminChat } from "@/lib/ai/agent";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createTextStreamResponse } from "ai";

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
    return new Response(JSON.stringify({ error: "관리자 권한이 필요합니다" }), {
      status: 403,
    });
  }

  const { messages } = await request.json();

  if (!messages || !Array.isArray(messages)) {
    return new Response(JSON.stringify({ error: "messages required" }), {
      status: 400,
    });
  }

  // 플랫폼 현황
  const { count: totalUsers } = await supabase
    .from("user_profiles")
    .select("*", { count: "exact", head: true });

  const { count: pendingApprovals } = await supabase
    .from("coupons")
    .select("*", { count: "exact", head: true })
    .eq("approval_status", "PENDING_APPROVAL");

  const result = await streamAdminChat(messages, {
    totalUsers: totalUsers || 0,
    pendingApprovals: pendingApprovals || 0,
  });

  return createTextStreamResponse({
    textStream: result.textStream,
  });
}
