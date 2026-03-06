"use client";

import { User } from "@supabase/supabase-js";
import {
  Settings,
  Shield,
  Bell,
  Palette,
  Globe,
  Database,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminSettingsProps {
  user: User;
}

export function AdminSettingsPage({ user }: AdminSettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" />
          설정
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          플랫폼 설정을 관리합니다
        </p>
      </div>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4" />
            관리자 계정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="text-sm text-muted-foreground">이메일</label>
            <Input value={user.email || ""} disabled className="mt-1" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">역할</label>
            <div className="mt-1">
              <Badge className="bg-red-100 text-red-700">
                <Shield className="w-3 h-3 mr-1" />
                관리자
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-4 h-4" />
            알림 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "신규 가맹점 가입", desc: "새로운 가맹점 등록 시 알림" },
            { label: "쿠폰 승인 요청", desc: "승인 대기 쿠폰 발생 시" },
            { label: "이상 거래 감지", desc: "AI가 이상 거래를 발견했을 때" },
            { label: "시스템 알림", desc: "서버 상태 및 오류 알림" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between py-2"
            >
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Badge variant="outline">활성</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Platform */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-4 h-4" />
            플랫폼 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">다국어 지원</p>
              <p className="text-xs text-muted-foreground">한국어 / English</p>
            </div>
            <Badge>한국어</Badge>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">테마</p>
              <p className="text-xs text-muted-foreground">시스템 설정 따름</p>
            </div>
            <Palette className="w-4 h-4 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>

      {/* Database */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Database className="w-4 h-4" />
            데이터베이스
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Supabase</p>
              <p className="text-xs text-muted-foreground">연결 상태</p>
            </div>
            <Badge className="bg-green-100 text-green-700">연결됨</Badge>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">AI 에이전트</p>
              <p className="text-xs text-muted-foreground">Claude API 상태</p>
            </div>
            <Badge className="bg-green-100 text-green-700">활성</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button>저장</Button>
      </div>
    </div>
  );
}
