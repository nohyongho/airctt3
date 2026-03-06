"use client";

import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import {
  Settings,
  Store,
  User as UserIcon,
  Bell,
  Shield,
  Save,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface MerchantSettingsProps {
  user: User;
}

interface MerchantInfo {
  id: string;
  name: string;
  business_number: string | null;
  type: string;
  phone: string | null;
}

export function MerchantSettingsPage({ user }: MerchantSettingsProps) {
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    business_number: "",
  });

  useEffect(() => {
    fetch("/api/merchant/analytics")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          const m = json.data;
          setMerchant(m);
          setForm({
            name: m.merchantName || "",
            phone: "",
            business_number: "",
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    // TODO: Implement save API
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" />
          설정
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          가맹점 정보 및 계정 설정을 관리합니다
        </p>
      </div>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserIcon className="w-4 h-4" />
            계정 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              이메일
            </label>
            <Input value={user.email || ""} disabled className="mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              이름
            </label>
            <Input
              value={user.user_metadata?.name || ""}
              disabled
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              역할
            </label>
            <div className="mt-1">
              <Badge className="bg-blue-100 text-blue-700">가맹점주</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Store className="w-4 h-4" />
            사업자 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              상호명
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              사업자 등록번호
            </label>
            <Input
              value={form.business_number}
              onChange={(e) =>
                setForm({ ...form, business_number: e.target.value })
              }
              placeholder="000-00-00000"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              연락처
            </label>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="010-0000-0000"
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-4 h-4" />
            알림 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "쿠폰 사용 알림", desc: "고객이 쿠폰을 사용할 때 알림" },
            { label: "승인 결과 알림", desc: "쿠폰 승인/거절 시 알림" },
            { label: "AI 인사이트 알림", desc: "AI가 새로운 분석 결과를 발견했을 때" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between py-2"
            >
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Badge variant="outline" className="text-xs">
                활성
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4" />
            보안
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">비밀번호 변경</p>
              <p className="text-xs text-muted-foreground">
                마지막 변경: 알 수 없음
              </p>
            </div>
            <Button variant="outline" size="sm">
              변경
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">2단계 인증</p>
              <p className="text-xs text-muted-foreground">
                추가 보안을 위한 2FA 설정
              </p>
            </div>
            <Badge variant="outline" className="text-xs text-yellow-600">
              미설정
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-2">
        {saved && (
          <Badge className="bg-green-100 text-green-700 self-center">
            <CheckCircle className="w-3 h-3 mr-1" />
            저장 완료
          </Badge>
        )}
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          저장
        </Button>
      </div>
    </div>
  );
}
