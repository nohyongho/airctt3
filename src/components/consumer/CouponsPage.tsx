"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Ticket,
  ChevronLeft,
  Loader2,
  Gift,
  Clock,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

interface CouponsPageProps {
  user: User;
}

interface CouponIssue {
  id: string;
  code: string;
  status: string;
  expires_at: string | null;
  created_at: string;
  coupon?: {
    id: string;
    title: string;
    discount_type: string;
    discount_value: number;
    stores?: { name: string } | null;
  };
}

export function CouponsPage({ user }: CouponsPageProps) {
  const [loading, setLoading] = useState(true);
  const [walletData, setWalletData] = useState<{
    activeCoupons: number;
    balance: number;
  }>({ activeCoupons: 0, balance: 0 });

  useEffect(() => {
    fetch("/api/wallet")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setWalletData({
            activeCoupons: json.data.activeCoupons || 0,
            balance: json.data.balance || 0,
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 glass px-4 py-3 safe-area-top">
        <div className="flex items-center gap-3">
          <Link href="/consumer">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-lg">내 쿠폰</h1>
        </div>
      </div>

      {/* Summary Card */}
      <div className="px-4 mt-4">
        <Card className="bg-gradient-to-br from-blue-600 to-purple-600 text-white border-0">
          <CardContent className="p-5">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-3xl font-bold">
                  {loading ? "-" : walletData.activeCoupons}
                </p>
                <p className="text-white/70 text-xs mt-1">보유 쿠폰</p>
              </div>
              <div>
                <p className="text-3xl font-bold">
                  {loading ? "-" : walletData.balance.toLocaleString()}
                </p>
                <p className="text-white/70 text-xs mt-1">포인트</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="px-4 mt-6">
        <Tabs defaultValue="active">
          <TabsList className="w-full">
            <TabsTrigger value="active" className="flex-1">
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              사용 가능
            </TabsTrigger>
            <TabsTrigger value="used" className="flex-1">
              <Ticket className="w-3.5 h-3.5 mr-1" />
              사용 완료
            </TabsTrigger>
            <TabsTrigger value="expired" className="flex-1">
              <Clock className="w-3.5 h-3.5 mr-1" />
              만료
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : walletData.activeCoupons === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Gift className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p className="font-medium">보유한 쿠폰이 없습니다</p>
                <p className="text-xs mt-1">구름장터에서 쿠폰을 받아보세요</p>
                <Link href="/consumer/market">
                  <Button className="mt-4" size="sm">
                    쿠폰 둘러보기
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <p>활성 쿠폰 {walletData.activeCoupons}개</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="used" className="mt-4">
            <div className="text-center py-12 text-muted-foreground">
              <Ticket className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>사용한 쿠폰이 없습니다</p>
            </div>
          </TabsContent>

          <TabsContent value="expired" className="mt-4">
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>만료된 쿠폰이 없습니다</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
