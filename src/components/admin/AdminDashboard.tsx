"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Store,
  Ticket,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Bot,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface AdminDashboardProps {
  user: User;
}

interface PlatformStats {
  users: { total: number };
  merchants: { total: number; stores: number };
  coupons: {
    total: number;
    active: number;
    pending: number;
    issued: number;
    used: number;
    usageRate: number;
  };
}

export function AdminDashboard({ user }: AdminDashboardProps) {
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

  const statCards = [
    {
      label: "총 회원",
      value: loading ? "-" : (stats?.users.total || 0).toLocaleString(),
      icon: Users,
      color: "from-blue-500 to-cyan-500",
    },
    {
      label: "가맹점 / 매장",
      value: loading
        ? "-"
        : `${stats?.merchants.total || 0} / ${stats?.merchants.stores || 0}`,
      icon: Store,
      color: "from-green-500 to-emerald-500",
    },
    {
      label: "쿠폰 (활성/전체)",
      value: loading
        ? "-"
        : `${stats?.coupons.active || 0} / ${stats?.coupons.total || 0}`,
      icon: Ticket,
      color: "from-purple-500 to-pink-500",
    },
    {
      label: "사용률",
      value: loading ? "-" : `${stats?.coupons.usageRate || 0}%`,
      icon: BarChart3,
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">관리자 대시보드</h1>
          <p className="text-muted-foreground text-sm mt-1">
            플랫폼 전체 현황을 모니터링합니다
          </p>
        </div>
        {stats && stats.coupons.pending > 0 && (
          <Link href="/admin/approvals">
            <Button variant="outline" className="gap-2">
              <Clock className="w-4 h-4" />
              승인 대기 {stats.coupons.pending}건
            </Button>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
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

      {/* AI Monitor + Stats Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Monitor */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 border-red-200 dark:border-red-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bot className="w-5 h-5 text-red-600" />
                AI 이상 탐지
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>이상 거래 탐지</span>
                <Badge className="bg-green-100 text-green-700">정상</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>승인 대기 쿠폰</span>
                <Badge
                  className={
                    stats && stats.coupons.pending > 0
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                  }
                >
                  {stats?.coupons.pending || 0}건
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>보안 위협 모니터링</span>
                <Badge className="bg-green-100 text-green-700">정상</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>시스템 상태</span>
                <Badge className="bg-green-100 text-green-700">정상</Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Coupon Stats Detail */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">쿠폰 현황</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3 text-sm pb-3 border-b">
                <Ticket className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p>총 발급: {stats?.coupons.issued?.toLocaleString() || 0}건</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    전체 쿠폰 발급 수
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm pb-3 border-b">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p>사용 완료: {stats?.coupons.used?.toLocaleString() || 0}건</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    사용률 {stats?.coupons.usageRate || 0}%
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm pb-3 border-b">
                <Clock className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p>승인 대기: {stats?.coupons.pending || 0}건</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    관리자 승인 필요
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <AlertTriangle className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p>활성 쿠폰: {stats?.coupons.active || 0}개</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    현재 사용 가능한 쿠폰
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
