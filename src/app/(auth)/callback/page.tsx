"use client";

import { Suspense, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";

function CallbackContent() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/consumer";

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        window.location.href = redirectTo;
      }
    });
  }, [redirectTo]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <Sparkles className="w-12 h-12 text-blue-500 mx-auto animate-pulse" />
        <p className="text-muted-foreground">인증 처리 중...</p>
      </div>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <Sparkles className="w-12 h-12 text-blue-500 mx-auto animate-pulse" />
            <p className="text-muted-foreground">로딩 중...</p>
          </div>
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
