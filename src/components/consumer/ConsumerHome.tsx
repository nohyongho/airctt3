"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  MapPin,
  Ticket,
  TrendingUp,
  Gift,
  Bot,
  Store,
  Zap,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const quickActions = [
  {
    icon: Ticket,
    label: "내 쿠폰",
    href: "/consumer/wallet",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: MapPin,
    label: "근처 매장",
    href: "/consumer/stores",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: Store,
    label: "구름장터",
    href: "/consumer/market",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Bot,
    label: "AI 추천",
    href: "#ai",
    color: "from-orange-500 to-red-500",
  },
];

interface ConsumerHomeProps {
  user: User;
}

interface CouponItem {
  id: string;
  title: string;
  discount_type: string;
  discount_value: number;
  stores?: { name: string; address: string } | null;
}

export function ConsumerHome({ user }: ConsumerHomeProps) {
  const displayName =
    user.user_metadata?.name || user.email?.split("@")[0] || "회원";

  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coupons?limit=5")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCoupons(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 glass px-4 py-3 safe-area-top">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">안녕하세요</p>
            <h1 className="text-lg font-bold">{displayName}님</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              AI 활성
            </Badge>
          </div>
        </div>
      </div>

      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <Card className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 border-0 text-white overflow-hidden relative">
          <CardContent className="p-6 relative z-10">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/80 text-sm">AI 쿠폰 에이전트</p>
                <h2 className="text-2xl font-bold mt-1">
                  맞춤 쿠폰을
                  <br />
                  추천받아보세요
                </h2>
                <Button
                  size="sm"
                  className="mt-3 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  AI에게 물어보기
                </Button>
              </div>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-6xl"
              >
                <Bot className="w-16 h-16 text-white/40" />
              </motion.div>
            </div>
          </CardContent>
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full" />
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3 px-4 mt-6">
        {quickActions.map((action, i) => (
          <motion.div
            key={action.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link href={action.href}>
              <div className="flex flex-col items-center gap-1.5 group">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow`}
                >
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  {action.label}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Coupons Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="px-4 mt-8"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-base flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-blue-500" />
            추천 쿠폰
          </h3>
          <Link
            href="/consumer/market"
            className="text-xs text-blue-600 hover:underline"
          >
            전체보기
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : coupons.length > 0 ? (
          <div className="space-y-3">
            {coupons.map((coupon, i) => (
              <motion.div
                key={coupon.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                <Card className="hover-lift cursor-pointer">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 flex items-center justify-center flex-shrink-0">
                      <Gift className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {coupon.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {coupon.stores?.name || "매장 정보 없음"}
                      </p>
                    </div>
                    <Badge className="bg-blue-600 text-white font-bold text-xs">
                      {coupon.discount_type === "percent"
                        ? `${coupon.discount_value}%`
                        : `${coupon.discount_value.toLocaleString()}원`}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <Gift className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>현재 사용 가능한 쿠폰이 없습니다</p>
          </div>
        )}
      </motion.div>

      {/* Trending Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="px-4 mt-8 mb-8"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-base flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-green-500" />
            인기 쿠폰
          </h3>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {["맛집 할인", "카페 무료", "뷰티 특가", "운동 할인"].map(
            (tag, i) => (
              <Badge
                key={i}
                variant="outline"
                className="whitespace-nowrap px-4 py-2 text-sm cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
              >
                #{tag}
              </Badge>
            )
          )}
        </div>
      </motion.div>
    </div>
  );
}
