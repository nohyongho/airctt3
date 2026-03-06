"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Ticket,
  CheckCircle,
  XCircle,
  Bot,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PendingCoupon {
  id: string;
  title: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  total_issuable: number;
  valid_from: string;
  valid_to: string;
  merchants?: { name: string; type: string } | null;
  stores?: { name: string; address: string } | null;
}

interface AIReview {
  recommendation: string;
  confidence: number;
  reasons: string[];
  riskLevel: string;
}

export function AdminApprovalsPage() {
  const [coupons, setCoupons] = useState<PendingCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Record<string, AIReview>>({});
  const [reviewing, setReviewing] = useState<string | null>(null);

  const fetchPending = () => {
    setLoading(true);
    fetch("/api/admin/coupons?status=PENDING_APPROVAL")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCoupons(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (couponId: string, action: "APPROVED" | "REJECTED") => {
    setActing(couponId);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupon_id: couponId, action }),
      });
      const json = await res.json();
      if (json.success) {
        setCoupons((prev) => prev.filter((c) => c.id !== couponId));
      }
    } catch {
      // error handled silently
    } finally {
      setActing(null);
    }
  };

  const handleAIReview = async (couponId: string) => {
    setReviewing(couponId);
    try {
      const res = await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coupon_id: couponId }),
      });
      const json = await res.json();
      if (json.success) {
        setReviews((prev) => ({ ...prev, [couponId]: json.data }));
      }
    } catch {
      // error handled silently
    } finally {
      setReviewing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">쿠폰 승인 관리</h1>
        <p className="text-muted-foreground text-sm mt-1">
          가맹점에서 요청한 쿠폰을 검토하고 승인합니다
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : coupons.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
          <p>승인 대기 중인 쿠폰이 없습니다</p>
        </div>
      ) : (
        <div className="space-y-4">
          {coupons.map((coupon, i) => {
            const review = reviews[coupon.id];

            return (
              <motion.div
                key={coupon.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 flex items-center justify-center flex-shrink-0">
                        <Ticket className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{coupon.title}</h3>
                          <Badge className="bg-yellow-100 text-yellow-700">
                            승인대기
                          </Badge>
                        </div>
                        {coupon.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {coupon.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                          <span>
                            가맹점: {coupon.merchants?.name || "알 수 없음"}
                          </span>
                          <span>
                            할인:{" "}
                            {coupon.discount_type === "percent"
                              ? `${coupon.discount_value}%`
                              : `${coupon.discount_value.toLocaleString()}원`}
                          </span>
                          <span>발급 한도: {coupon.total_issuable}개</span>
                          <span>
                            기간: {coupon.valid_from.split("T")[0]} ~{" "}
                            {coupon.valid_to.split("T")[0]}
                          </span>
                        </div>

                        {/* AI Review Result */}
                        {review && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg text-sm">
                            <div className="flex items-center gap-2 mb-1">
                              <Sparkles className="w-4 h-4 text-blue-600" />
                              <span className="font-medium text-blue-700 dark:text-blue-300">
                                AI 검토 결과
                              </span>
                              <Badge
                                className={
                                  review.recommendation === "approve"
                                    ? "bg-green-100 text-green-700"
                                    : review.recommendation === "reject"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-yellow-100 text-yellow-700"
                                }
                              >
                                {review.recommendation === "approve"
                                  ? "승인 추천"
                                  : review.recommendation === "reject"
                                    ? "거절 추천"
                                    : "추가 검토"}
                              </Badge>
                              <Badge variant="outline">
                                위험도: {review.riskLevel}
                              </Badge>
                            </div>
                            <ul className="list-disc list-inside text-xs text-muted-foreground space-y-0.5">
                              {review.reasons.map((r, idx) => (
                                <li key={idx}>{r}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 mt-3">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => handleAction(coupon.id, "APPROVED")}
                            disabled={acting === coupon.id}
                          >
                            {acting === coupon.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5 mr-1" />
                            )}
                            승인
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => handleAction(coupon.id, "REJECTED")}
                            disabled={acting === coupon.id}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            거절
                          </Button>
                          {!review && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAIReview(coupon.id)}
                              disabled={reviewing === coupon.id}
                            >
                              {reviewing === coupon.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                              ) : (
                                <Bot className="w-3.5 h-3.5 mr-1" />
                              )}
                              AI 검토
                            </Button>
                          )}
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
    </div>
  );
}
