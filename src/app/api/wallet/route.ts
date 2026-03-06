import {
  getAuthenticatedUser,
  unauthorizedResponse,
  successResponse,
  errorResponse,
} from "@/lib/auth/helpers";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// GET /api/wallet - 내 지갑 정보
export async function GET() {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const supabase = await createServerSupabaseClient();

  // 지갑 잔액
  const { data: wallet, error: walletError } = await supabase
    .from("wallets")
    .select("*")
    .eq("user_id", user.id)
    .single();

  // 내 쿠폰 수
  const { count: couponCount } = await supabase
    .from("coupon_issues")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "active");

  // 최근 거래 이력
  const { data: transactions } = await supabase
    .from("wallet_transactions")
    .select("*")
    .eq("wallet_id", wallet?.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return successResponse({
    balance: wallet?.balance || 0,
    activeCoupons: couponCount || 0,
    recentTransactions: transactions || [],
  });
}
