"use client";

import { User } from "@supabase/supabase-js";
import { motion } from "framer-motion";
import {
  Wallet,
  Ticket,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Gift,
  ChevronLeft,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

interface WalletPageProps {
  user: User;
}

export function WalletPage({ user }: WalletPageProps) {
  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 glass px-4 py-3 safe-area-top">
        <div className="flex items-center gap-3">
          <Link href="/consumer">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-lg">내 지갑</h1>
        </div>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <Card className="bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700 border-0 text-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <Wallet className="w-4 h-4" />
              포인트 잔액
            </div>
            <p className="text-3xl font-bold mt-2">
              0<span className="text-lg ml-1">P</span>
            </p>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1.5 text-white/80 text-xs">
                <Ticket className="w-3.5 h-3.5" />
                활성 쿠폰 <strong className="text-white">0</strong>장
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tabs */}
      <div className="px-4 mt-6">
        <Tabs defaultValue="coupons">
          <TabsList className="w-full">
            <TabsTrigger value="coupons" className="flex-1">
              쿠폰
            </TabsTrigger>
            <TabsTrigger value="points" className="flex-1">
              포인트
            </TabsTrigger>
            <TabsTrigger value="membership" className="flex-1">
              멤버십
            </TabsTrigger>
          </TabsList>

          <TabsContent value="coupons" className="mt-4 space-y-3">
            <div className="text-center py-12 text-muted-foreground">
              <Ticket className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-sm">보유 쿠폰이 없습니다</p>
              <Link href="/consumer/market">
                <Button size="sm" variant="outline" className="mt-3">
                  쿠폰 찾아보기
                </Button>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="points" className="mt-4 space-y-3">
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-sm">포인트 내역이 없습니다</p>
            </div>
          </TabsContent>

          <TabsContent value="membership" className="mt-4">
            <Card className="bg-muted/50">
              <CardContent className="p-6 text-center">
                <Gift className="w-12 h-12 mx-auto mb-3 text-purple-500" />
                <p className="font-semibold">멤버십 준비 중</p>
                <p className="text-xs text-muted-foreground mt-1">
                  곧 VIP 등급과 특별 혜택이 제공됩니다
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
