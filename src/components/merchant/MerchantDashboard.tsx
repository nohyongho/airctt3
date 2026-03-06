"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Ticket,
  Store,
  TrendingUp,
  BarChart3,
  Bot,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface MerchantDashboardProps {
  user: User;
}

interface Analytics {
  merchantName: string;
  activeCoupons: number;
  storeCount: number;
  couponIssued: number;
  couponUsed: number;
  usageRate: number;
}

export function MerchantDashboard({ user }: MerchantDashboardProps) {
  const name = user.user_metadata?.name || "가맹점주";
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/merchant/analytics")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setAnalytics(json.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      label: "활성 쿠폰",
      value: loading ? "-" : String(analytics?.activeCoupons || 0),
      icon: Ticket,
      color: "from-blue-500 to-cyan-500",
    },
    {
      label: "매장 수",
      value: loading ? "-" : String(analytics?.storeCount || 0),
      icon: Store,
      color: "from-green-500 to-emerald-500",
    },
    {
      label: "쿠폰 발급",
      value: loading ? "-" : String(analytics?.couponIssued || 0),
      icon: TrendingUp,
      color: "from-purple-500 to-pink-500",
    },
    {
      label: "사용률",
      value: loading ? "-" : `${analytics?.usageRate || 0}%`,
      icon: BarChart3,
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {analytics?.merchantName || name}님의 대시보드
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            매장 현황을 확인하세요
          </p>
        </div>
        <Link href="/merchant/ai-analysis">
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <Bot className="w-4 h-4 mr-2" />
            AI 분석
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="hover-lift">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                  >
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  {loading && (
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  )}
                </div>
                <p className="text-2xl font-bold mt-3">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.label}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* AI Insight Card */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="w-5 h-5 text-blue-600" />
              AI 인사이트
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {analytics && analytics.couponIssued > 0 ? (
              <>
                <p>
                  <strong>쿠폰 현황:</strong> 총 {analytics.couponIssued}건
                  발급, {analytics.couponUsed}건 사용 (사용률{" "}
                  {analytics.usageRate}%)
                </p>
                <p>
                  <strong>제안:</strong>{" "}
                  {analytics.usageRate < 30
                    ? "쿠폰 사용률이 낮습니다. 할인율을 높이거나 유효기간을 연장해보세요."
                    : analytics.usageRate < 60
                      ? "쿠폰 사용률이 양호합니다. 신규 쿠폰 발행으로 매출을 더 높여보세요."
                      : "쿠폰 사용률이 매우 높습니다! 프리미엄 쿠폰을 추가로 발행해보세요."}
                </p>
              </>
            ) : (
              <p>
                아직 데이터가 부족합니다. 쿠폰을 발행하면 AI가 매출 인사이트를
                제공합니다.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "쿠폰 관리", href: "/merchant/coupons" },
          { label: "매장 관리", href: "/merchant/stores" },
          { label: "AI 분석", href: "/merchant/ai-analysis" },
          { label: "설정", href: "/merchant/settings" },
        ].map((action) => (
          <Link key={action.label} href={action.href}>
            <Button
              variant="outline"
              className="h-auto py-4 w-full flex flex-col items-center gap-1"
            >
              {action.label}
              <ArrowUpRight className="w-3 h-3" />
            </Button>
          </Link>
        ))}
      </div>
    </div>
  );
}
