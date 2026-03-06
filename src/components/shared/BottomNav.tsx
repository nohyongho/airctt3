"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ShoppingBag,
  Wallet,
  User,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/consumer", icon: Home, label: "홈" },
  { href: "/consumer/market", icon: ShoppingBag, label: "장터" },
  { href: "#ai", icon: Sparkles, label: "AI", isCenter: true },
  { href: "/consumer/wallet", icon: Wallet, label: "지갑" },
  { href: "/consumer/profile", icon: User, label: "프로필" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <div className="glass rounded-2xl px-2 py-1.5 flex items-center gap-1 shadow-lg">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/consumer" && pathname.startsWith(item.href));
          const Icon = item.icon;

          if (item.isCenter) {
            return (
              <motion.button
                key={item.href}
                whileTap={{ scale: 0.9 }}
                className="relative -top-4 mx-1"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </motion.div>
                </div>
                <span className="text-[10px] text-center block mt-1 font-medium text-blue-600">
                  {item.label}
                </span>
              </motion.button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-colors",
                isActive
                  ? "text-blue-600 bg-blue-50 dark:bg-blue-950"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5 font-medium">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
