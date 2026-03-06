"use client";

import { useEffect, useState } from "react";
import {
  Store,
  Search,
  Loader2,
  MapPin,
  Ticket,
  MoreHorizontal,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface StoreItem {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  is_active: boolean;
  merchants?: { name: string } | null;
  coupons?: { id: string }[];
}

export function AdminStoresPage() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/stores")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setStores(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Store className="w-6 h-6" />
          매장 관리
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          플랫폼에 등록된 모든 매장을 관리합니다
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="매장명 또는 주소로 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stores.length}</p>
            <p className="text-xs text-muted-foreground">전체 매장</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">
              {stores.filter((s) => s.is_active).length}
            </p>
            <p className="text-xs text-muted-foreground">활성 매장</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-red-600">
              {stores.filter((s) => !s.is_active).length}
            </p>
            <p className="text-xs text-muted-foreground">비활성 매장</p>
          </CardContent>
        </Card>
      </div>

      {/* Store List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">매장 목록</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Store className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">
                {search ? "검색 결과가 없습니다" : "등록된 매장이 없습니다"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((store, i) => (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 flex items-center justify-center">
                      <Store className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{store.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate max-w-[200px]">
                          {store.address}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      className={
                        store.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }
                    >
                      {store.is_active ? "활성" : "비활성"}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      <Ticket className="w-3 h-3 mr-1" />
                      {store.coupons?.length || 0}
                    </Badge>
                    <Button variant="ghost" size="icon" className="w-8 h-8">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
