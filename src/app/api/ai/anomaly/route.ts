import { detectAnomalies } from "@/lib/ai/agent";
import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// POST /api/ai/anomaly - AI 이상 거래 탐지
export async function POST() {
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

  // 최근 24시간 쿠폰 발급 내역 조회
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: recentIssues } = await supabase
    .from("coupon_issues")
    .select("user_id, coupon_id, created_at")
    .gte("created_at", oneDayAgo)
    .order("created_at", { ascending: false })
    .limit(100);

  // 비정상 패턴 탐지 (같은 사용자가 단시간 대량 발급)
  const userIssueCounts = new Map<string, number>();
  const unusualPatterns: string[] = [];

  for (const issue of recentIssues || []) {
    const count = (userIssueCounts.get(issue.user_id) || 0) + 1;
    userIssueCounts.set(issue.user_id, count);

    if (count > 10) {
      unusualPatterns.push(
        `사용자 ${issue.user_id.slice(0, 8)}...이(가) 24시간 내 ${count}건 발급`
      );
    }
  }

  try {
    const analysis = await detectAnomalies({
      recentIssues: (recentIssues || []).map((i) => ({
        user_id: i.user_id,
        coupon_id: i.coupon_id,
        issued_at: i.created_at,
      })),
      unusualPatterns,
    });

    return successResponse({
      ...analysis,
      totalIssuesLast24h: recentIssues?.length || 0,
      uniqueUsers: userIssueCounts.size,
    });
  } catch {
    return errorResponse("이상 탐지 분석 중 오류가 발생했습니다", 500);
  }
}
