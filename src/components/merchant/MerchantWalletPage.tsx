"use client";

import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  Clock,
  CreditCard,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface WalletData {
  balance: number;
  transactions: {
    id: string;
    type: string;
    amount: number;
    description: string | null;
    created_at: string;
  }[];
}

export function MerchantWalletPage() {
  const [data, setData] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wallet")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setData(json.data);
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

  const balance = data?.balance || 0;
  const transactions = data?.transactions || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Wallet className="w-6 h-6" />
          지갑
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          수익 및 거래 내역을 관리합니다
        </p>
      </div>

      {/* Balance Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 border-0 text-white">
          <CardContent className="p-6">
            <p className="text-white/70 text-sm">총 잔액</p>
            <p className="text-3xl font-bold mt-1">
              {balance.toLocaleString()}원
            </p>
            <div className="flex gap-2 mt-4">
              <Button
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-0"
              >
                <ArrowUpRight className="w-4 h-4 mr-1" />
                출금
              </Button>
              <Button
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-0"
              >
                <CreditCard className="w-4 h-4 mr-1" />
                충전
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">이번 달 수입</p>
                <p className="font-bold text-sm">
                  {transactions
                    .filter((t) => t.amount > 0)
                    .reduce((s, t) => s + t.amount, 0)
                    .toLocaleString()}
                  원
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">이번 달 지출</p>
                <p className="font-bold text-sm">
                  {Math.abs(
                    transactions
                      .filter((t) => t.amount < 0)
                      .reduce((s, t) => s + t.amount, 0)
                  ).toLocaleString()}
                  원
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            거래 내역
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>거래 내역이 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        tx.amount > 0
                          ? "bg-green-100 dark:bg-green-900"
                          : "bg-red-100 dark:bg-red-900"
                      }`}
                    >
                      {tx.amount > 0 ? (
                        <ArrowDownLeft className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {tx.description || tx.type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.created_at.split("T")[0]}
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={
                      tx.amount > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }
                  >
                    {tx.amount > 0 ? "+" : ""}
                    {tx.amount.toLocaleString()}원
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
