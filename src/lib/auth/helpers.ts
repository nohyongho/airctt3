import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// API 라우트에서 인증된 사용자를 가져오는 헬퍼
export async function getAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, error: "Unauthorized" };
  }

  return { user, error: null };
}

// 인증 실패 시 JSON 응답
export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

// 에러 응답 헬퍼
export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// 성공 응답 헬퍼
export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}
