"use client";

import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  User as UserIcon,
  Settings,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Ticket,
  Star,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

interface ProfilePageProps {
  user: User;
}

const menuItems = [
  { icon: Ticket, label: "쿠폰 사용 내역", href: "/orders" },
  { icon: Star, label: "즐겨찾기 매장", href: "/favorites" },
  { icon: Bell, label: "알림 설정", href: "/notifications" },
  { icon: Shield, label: "개인정보 보호", href: "/privacy" },
  { icon: Settings, label: "앱 설정", href: "/settings" },
  { icon: HelpCircle, label: "고객센터", href: "/help" },
];

export function ProfilePage({ user }: ProfilePageProps) {
  const supabase = createClient();
  const displayName =
    user.user_metadata?.name || user.email?.split("@")[0] || "회원";
  const initial = displayName.charAt(0).toUpperCase();

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 glass px-4 py-3 safe-area-top">
        <div className="flex items-center gap-3">
          <Link href="/consumer">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-lg">프로필</h1>
        </div>
      </div>

      {/* Profile Card */}
      <div className="px-4 mt-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xl font-bold">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-lg font-bold">{displayName}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Menu Items */}
      <div className="px-4 mt-4">
        <Card>
          <CardContent className="p-0">
            {menuItems.map((item, i) => (
              <div key={item.label}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50 transition-colors"
                >
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                  <span className="flex-1 text-sm">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </Link>
                {i < menuItems.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Logout */}
      <div className="px-4 mt-4 mb-8">
        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          로그아웃
        </Button>
      </div>
    </div>
  );
}
