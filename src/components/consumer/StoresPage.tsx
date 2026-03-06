"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Search,
  Store,
  Ticket,
  Loader2,
  ChevronLeft,
  Navigation,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface StoreItem {
  id: string;
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  hero_image_url: string | null;
  is_active: boolean;
  distance?: number | null;
  merchants?: { name: string; type: string } | null;
  coupons?: { id: string; title: string; discount_type: string; discount_value: number; valid_to: string }[];
}

export function StoresPage() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    // 위치 권한 요청
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          // 위치 거부 시 기본값
          fetchStores();
        }
      );
    } else {
      fetchStores();
    }
  }, []);

  useEffect(() => {
    if (location) fetchStores(location);
  }, [location]);

  const fetchStores = (loc?: { lat: number; lng: number }) => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "30" });
    if (loc) {
      params.set("lat", String(loc.lat));
      params.set("lng", String(loc.lng));
    }
    fetch(`/api/stores?${params}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setStores(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const filtered = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 glass px-4 py-3 safe-area-top space-y-3">
        <div className="flex items-center gap-3">
          <Link href="/consumer">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-lg">근처 매장</h1>
          <div className="flex-1" />
          {location && (
            <Badge variant="secondary" className="text-xs">
              <Navigation className="w-3 h-3 mr-1" />
              위치 ON
            </Badge>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="매장명 또는 주소 검색..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Store List */}
      <div className="px-4 mt-4 space-y-3 pb-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Store className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>{search ? "검색 결과가 없습니다" : "근처에 매장이 없습니다"}</p>
          </div>
        ) : (
          filtered.map((store, i) => {
            const activeCoupons = store.coupons?.filter(
              (c) => new Date(c.valid_to) > new Date()
            ) || [];

            return (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="hover-lift cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 flex items-center justify-center flex-shrink-0">
                        {store.hero_image_url ? (
                          <img
                            src={store.hero_image_url}
                            alt={store.name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <Store className="w-7 h-7 text-green-600 dark:text-green-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">
                            {store.name}
                          </p>
                          {store.merchants?.type && (
                            <Badge variant="outline" className="text-[10px]">
                              {store.merchants.type}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {store.address}
                          {store.distance != null && (
                            <span className="text-blue-600 font-medium ml-1">
                              {store.distance < 1
                                ? `${Math.round(store.distance * 1000)}m`
                                : `${store.distance.toFixed(1)}km`}
                            </span>
                          )}
                        </p>
                        {activeCoupons.length > 0 && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <Ticket className="w-3 h-3 text-blue-500" />
                            <span className="text-xs text-blue-600 font-medium">
                              쿠폰 {activeCoupons.length}개 사용 가능
                            </span>
                          </div>
                        )}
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
