"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Store,
  Plus,
  MapPin,
  Phone,
  Ticket,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MerchantStoresPageProps {
  user: User;
}

interface StoreItem {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  hero_image_url: string | null;
  is_active: boolean;
  coupons?: { id: string; title: string; is_active: boolean; approval_status: string }[];
}

export function MerchantStoresPage({ user }: MerchantStoresPageProps) {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
  });

  const fetchStores = () => {
    setLoading(true);
    fetch("/api/merchant/stores")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setStores(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/merchant/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        setShowCreate(false);
        setForm({ name: "", address: "", phone: "" });
        fetchStores();
      }
    } catch {
      // error handled silently
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">매장 관리</h1>
          <p className="text-muted-foreground text-sm mt-1">
            매장 정보를 관리하세요
          </p>
        </div>
        <Button
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white"
          onClick={() => setShowCreate(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          새 매장 등록
        </Button>
      </div>

      {/* Store List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : stores.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p>등록된 매장이 없습니다</p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => setShowCreate(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            첫 매장 등록하기
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stores.map((store, i) => {
            const activeCoupons =
              store.coupons?.filter(
                (c) => c.is_active && c.approval_status === "APPROVED"
              ) || [];

            return (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="hover-lift">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900 dark:to-teal-900 flex items-center justify-center flex-shrink-0">
                        <Store className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold truncate">{store.name}</h3>
                          <Badge
                            className={
                              store.is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-700"
                            }
                          >
                            {store.is_active ? "운영중" : "휴업"}
                          </Badge>
                        </div>
                        <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                          <p className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3" />
                            {store.address}
                          </p>
                          {store.phone && (
                            <p className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3" />
                              {store.phone}
                            </p>
                          )}
                          <p className="flex items-center gap-1.5">
                            <Ticket className="w-3 h-3" />
                            활성 쿠폰 {activeCoupons.length}개
                          </p>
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

      {/* Create Store Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>새 매장 등록</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>매장명</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="예: 쿠폰톡톡 카페 강남점"
              />
            </div>
            <div>
              <Label>주소</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="예: 서울시 강남구 역삼동 123-45"
              />
            </div>
            <div>
              <Label>전화번호 (선택)</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="예: 02-1234-5678"
              />
            </div>
            <Button
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              onClick={handleCreate}
              disabled={creating || !form.name || !form.address}
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              매장 등록
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
