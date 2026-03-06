"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Ticket,
  Plus,
  Search,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface MerchantCouponsPageProps {
  user: User;
}

interface CouponItem {
  id: string;
  title: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  is_active: boolean;
  approval_status: string;
  valid_from: string;
  valid_to: string;
  total_issuable: number;
  per_user_limit: number;
  radius_km: number;
  store_id: string | null;
  stores?: { name: string; address: string } | null;
  coupon_issues?: { count: number }[];
}

const statusLabels: Record<string, { text: string; color: string }> = {
  DRAFT: { text: "임시저장", color: "bg-gray-100 text-gray-700" },
  PENDING_APPROVAL: { text: "승인대기", color: "bg-yellow-100 text-yellow-700" },
  APPROVED: { text: "승인됨", color: "bg-green-100 text-green-700" },
  REJECTED: { text: "거절됨", color: "bg-red-100 text-red-700" },
};

export function MerchantCouponsPage({ user }: MerchantCouponsPageProps) {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    discount_type: "percent" as "percent" | "amount",
    discount_value: 10,
    valid_from: new Date().toISOString().split("T")[0],
    valid_to: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    total_issuable: 100,
    per_user_limit: 1,
  });

  const fetchCoupons = () => {
    setLoading(true);
    fetch("/api/merchant/coupons")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCoupons(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/merchant/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        setShowCreate(false);
        setForm({
          title: "",
          description: "",
          discount_type: "percent",
          discount_value: 10,
          valid_from: new Date().toISOString().split("T")[0],
          valid_to: new Date(Date.now() + 30 * 86400000)
            .toISOString()
            .split("T")[0],
          total_issuable: 100,
          per_user_limit: 1,
        });
        fetchCoupons();
      }
    } catch {
      // error handled silently
    } finally {
      setCreating(false);
    }
  };

  const filtered = coupons.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const activeCoupons = coupons.filter(
    (c) => c.is_active && c.approval_status === "APPROVED"
  );
  const totalUsed = coupons.reduce(
    (sum, c) => sum + (c.coupon_issues?.[0]?.count || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">쿠폰 관리</h1>
          <p className="text-muted-foreground text-sm mt-1">
            발행한 쿠폰을 관리하세요
          </p>
        </div>
        <Button
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white"
          onClick={() => setShowCreate(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          새 쿠폰 발행
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="쿠폰 검색..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{coupons.length}</p>
            <p className="text-xs text-muted-foreground">전체 쿠폰</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">
              {activeCoupons.length}
            </p>
            <p className="text-xs text-muted-foreground">활성 쿠폰</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-600">{totalUsed}</p>
            <p className="text-xs text-muted-foreground">총 사용</p>
          </CardContent>
        </Card>
      </div>

      {/* Coupon List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p>{search ? "검색 결과가 없습니다" : "아직 발행한 쿠폰이 없습니다"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((coupon, i) => {
            const issued = coupon.coupon_issues?.[0]?.count || 0;
            const status = statusLabels[coupon.approval_status] || statusLabels.DRAFT;
            const isExpired = new Date(coupon.valid_to) < new Date();

            return (
              <motion.div
                key={coupon.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="hover-lift cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 flex items-center justify-center flex-shrink-0">
                        <Ticket className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">
                            {coupon.title}
                          </p>
                          <Badge className={status.color}>{status.text}</Badge>
                          {isExpired && !coupon.is_active && (
                            <Badge className="bg-gray-100 text-gray-700">
                              만료
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                          <span>
                            {coupon.discount_type === "percent"
                              ? `${coupon.discount_value}% 할인`
                              : `${coupon.discount_value.toLocaleString()}원 할인`}
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {issued}/{coupon.total_issuable} 발급
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />~
                            {coupon.valid_to.split("T")[0]}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                            style={{
                              width: `${Math.min((issued / coupon.total_issuable) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Coupon Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>새 쿠폰 발행</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>쿠폰명</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="예: 아메리카노 50% 할인"
              />
            </div>
            <div>
              <Label>설명 (선택)</Label>
              <Input
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="쿠폰 상세 설명"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>할인 유형</Label>
                <select
                  className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                  value={form.discount_type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discount_type: e.target.value as "percent" | "amount",
                    })
                  }
                >
                  <option value="percent">퍼센트(%)</option>
                  <option value="amount">금액(원)</option>
                </select>
              </div>
              <div>
                <Label>할인 값</Label>
                <Input
                  type="number"
                  value={form.discount_value}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discount_value: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>시작일</Label>
                <Input
                  type="date"
                  value={form.valid_from}
                  onChange={(e) =>
                    setForm({ ...form, valid_from: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>종료일</Label>
                <Input
                  type="date"
                  value={form.valid_to}
                  onChange={(e) =>
                    setForm({ ...form, valid_to: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>총 발급 수</Label>
                <Input
                  type="number"
                  value={form.total_issuable}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      total_issuable: parseInt(e.target.value) || 100,
                    })
                  }
                />
              </div>
              <div>
                <Label>1인당 제한</Label>
                <Input
                  type="number"
                  value={form.per_user_limit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      per_user_limit: parseInt(e.target.value) || 1,
                    })
                  }
                />
              </div>
            </div>
            <Button
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              onClick={handleCreate}
              disabled={creating || !form.title}
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              쿠폰 발행 요청
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
