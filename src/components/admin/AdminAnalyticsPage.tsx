"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Loader2,
  Users,
  Store,
  Ticket,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface PlatformStats {
  users: { total: number };
  merchants: { total: number };
  stores: { total: number };
  coupons: { total: number; active: number; issued: number; used: number; usageRate: number };
}

export function AdminAnalyticsPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setStats(json.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const metrics = stats
    ? [
        {
          label: "총 사용자",
          value: stats.users.total,
          icon: Users,
          color: "from-blue-500 to-cyan-500",
          change: "+12%",
          up: true,
        },
        {
          label: "가맹점",
          value: stats.merchants.total,
          icon: Store,
          color: "from-purple-500 to-pink-500",
          change: "+5%",
          up: true,
        },
        {
          label: "활성 쿠폰",
          value: stats.coupons.active,
          icon: Ticket,
          color: "from-green-500 to-emerald-500",
          change: "+8%",
          up: true,
        },
        {
          label: "사용률",
          value: `${stats.coupons.usageRate}%`,
          icon: TrendingUp,
          color: "from-orange-500 to-red-500",
          change: stats.coupons.usageRate > 50 ? "+3%" : "-2%",
          up: stats.coupons.usageRate > 50,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6" />
          통계
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          플랫폼 전체 성과를 한눈에 확인합니다
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${metric.color} flex items-center justify-center`}
                  >
                    <metric.icon className="w-5 h-5 text-white" />
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      metric.up
                        ? "text-green-600 border-green-200"
                        : "text-red-600 border-red-200"
                    }
                  >
                    {metric.up ? (
                      <ArrowUpRight className="w-3 h-3 mr-1" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 mr-1" />
                    )}
                    {metric.change}
                  </Badge>
                </div>
                <p className="text-2xl font-bold mt-3">{metric.value}</p>
                <p className="text-xs text-muted-foreground">{metric.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Coupon Funnel */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">쿠폰 퍼널</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "총 생성", value: stats.coupons.total, pct: 100 },
                {
                  label: "활성",
                  value: stats.coupons.active,
                  pct: stats.coupons.total > 0 ? Math.round((stats.coupons.active / stats.coupons.total) * 100) : 0,
                },
                {
                  label: "발급됨",
                  value: stats.coupons.issued,
                  pct: stats.coupons.total > 0 ? Math.round((stats.coupons.issued / stats.coupons.total) * 100) : 0,
                },
                {
                  label: "사용됨",
                  value: stats.coupons.used,
                  pct: stats.coupons.issued > 0 ? Math.round((stats.coupons.used / stats.coupons.issued) * 100) : 0,
                },
              ].map((step) => (
                <div key={step.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{step.label}</span>
                    <span className="font-medium">
                      {step.value} ({step.pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${step.pct}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Platform Health */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">플랫폼 현황</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-3xl font-bold text-blue-600">
                {stats?.stores.total || 0}
              </p>
              <p className="text-xs text-muted-foreground mt-1">등록 매장</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-3xl font-bold text-green-600">
                {stats?.coupons.usageRate || 0}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">쿠폰 사용률</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
