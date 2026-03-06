"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ChevronLeft,
  ShoppingBag,
  Tag,
  Store,
  Sparkles,
  Loader2,
  Gift,
  Download,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import Link from "next/link";

const categories = [
  { id: "all", label: "전체", icon: ShoppingBag },
  { id: "coupon", label: "쿠폰거래", icon: Tag, color: "text-blue-600" },
  { id: "store", label: "입점매장", icon: Store, color: "text-purple-600" },
  { id: "ai", label: "AI 추천", icon: Sparkles, color: "text-orange-600" },
];

interface CouponItem {
  id: string;
  title: string;
  discount_type: string;
  discount_value: number;
  valid_to: string;
  stores?: { name: string; address: string } | null;
}

export function MarketPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [acquiring, setAcquiring] = useState<string | null>(null);
  const [acquired, setAcquired] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    fetch("/api/coupons?limit=30")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCoupons(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAcquire = async (couponId: string) => {
    setAcquiring(couponId);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupon_id: couponId }),
      });
      const json = await res.json();
      if (json.success) {
        setAcquired((prev) => new Set(prev).add(couponId));
      }
    } catch {
      // error handled silently
    } finally {
      setAcquiring(null);
    }
  };

  const filtered = coupons.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    (c.stores?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 glass px-4 py-3 safe-area-top space-y-3">
        <div className="flex items-center gap-3">
          <Link href="/consumer">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-lg">구름장터</h1>
          <div className="flex-1" />
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search className="w-4 h-4" />
          </Button>
        </div>

        {showSearch && (
          <Input
            placeholder="쿠폰 또는 매장 검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-sm"
            autoFocus
          />
        )}

        {/* Categories */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-1">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={activeCategory === cat.id ? "default" : "outline"}
                size="sm"
                className="whitespace-nowrap text-xs rounded-full"
                onClick={() => setActiveCategory(cat.id)}
              >
                <cat.icon className={`w-3.5 h-3.5 mr-1 ${activeCategory !== cat.id ? (cat.color || "") : ""}`} />
                {cat.label}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      {/* Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <Card className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-950 dark:to-blue-950 border-0">
          <CardContent className="p-4 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <div>
              <p className="font-semibold text-sm">AI가 분석한 오늘의 추천</p>
              <p className="text-xs text-muted-foreground">
                {coupons.length > 0
                  ? `${coupons.length}개의 쿠폰이 준비되어 있어요`
                  : "당신의 취향에 맞는 쿠폰을 찾았어요"}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Items */}
      <div className="px-4 mt-6 space-y-3 pb-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Gift className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>{search ? "검색 결과가 없습니다" : "사용 가능한 쿠폰이 없습니다"}</p>
          </div>
        ) : (
          filtered.map((coupon, i) => {
            const isAcquired = acquired.has(coupon.id);
            const discount =
              coupon.discount_type === "percent"
                ? `${coupon.discount_value}%`
                : `${coupon.discount_value.toLocaleString()}원`;

            return (
              <motion.div
                key={coupon.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="hover-lift">
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 flex items-center justify-center flex-shrink-0">
                        <Tag className="w-8 h-8 text-blue-500/50" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 text-[10px] px-1.5 py-0">
                            {discount} 할인
                          </Badge>
                        </div>
                        <p className="font-semibold text-sm truncate">
                          {coupon.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {coupon.stores?.name || "매장 정보 없음"}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[10px] text-muted-foreground">
                            ~{coupon.valid_to.split("T")[0]}
                          </span>
                          {isAcquired ? (
                            <Badge className="bg-green-100 text-green-700 text-xs">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              획득 완료
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                              onClick={() => handleAcquire(coupon.id)}
                              disabled={acquiring === coupon.id}
                            >
                              {acquiring === coupon.id ? (
                                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                              ) : (
                                <Download className="w-3 h-3 mr-1" />
                              )}
                              쿠폰 받기
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
