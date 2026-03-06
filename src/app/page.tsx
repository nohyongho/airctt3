import Link from "next/link";
import {
  Sparkles,
  Bot,
  Ticket,
  Store,
  BarChart3,
  Shield,
  ArrowRight,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Bot,
    title: "AI 쿠폰 에이전트",
    description: "맞춤형 쿠폰 추천, 스마트 알림, 자동 분석",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Ticket,
    title: "스마트 쿠폰 시스템",
    description: "위치 기반 발급, 선물하기, 실시간 추적",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Store,
    title: "매장 관리 AI",
    description: "매출 분석, 마케팅 제안, 고객 인사이트",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: BarChart3,
    title: "실시간 분석",
    description: "이상 거래 탐지, 트렌드 분석, 자동 리포트",
    color: "from-orange-500 to-red-500",
  },
  {
    icon: Shield,
    title: "보안 최우선",
    description: "인증 미들웨어, RLS 정책, 암호화 통신",
    color: "from-indigo-500 to-blue-500",
  },
  {
    icon: Zap,
    title: "최신 기술 스택",
    description: "Next.js 15, React 19, Supabase, Vercel AI SDK",
    color: "from-yellow-500 to-orange-500",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50/30 to-white dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Nav */}
      <nav className="sticky top-0 z-50 glass border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">AIRCTT2</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                로그인
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              >
                시작하기
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-medium mb-6">
          <Sparkles className="w-3 h-3" />
          AI 에이전트 기반 차세대 플랫폼
        </div>

        <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight max-w-3xl mx-auto">
          쿠폰의 미래,
          <br />
          <span className="gradient-text">AI가 바꿉니다</span>
        </h1>

        <p className="text-lg text-muted-foreground mt-6 max-w-xl mx-auto leading-relaxed">
          AI 에이전트가 맞춤 쿠폰을 추천하고, 매장 매출을 분석하고, 이상
          거래를 탐지합니다. 보안이 강화된 차세대 쿠폰 플랫폼.
        </p>

        <div className="flex items-center justify-center gap-4 mt-8">
          <Link href="/signup">
            <Button
              size="lg"
              className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium shadow-lg shadow-blue-500/25"
            >
              무료로 시작하기
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="h-12 px-8">
              로그인
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-10">주요 기능</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl bg-card border hover-lift cursor-pointer"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-md`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-base">{feature.title}</h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white">
          <h2 className="text-3xl font-bold">지금 시작하세요</h2>
          <p className="text-white/80 mt-3 max-w-md mx-auto">
            AI 쿠폰 플랫폼으로 매출을 높이고, 고객에게 최적의 경험을
            제공하세요.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="mt-6 bg-white text-blue-600 hover:bg-white/90 font-medium"
            >
              무료 가입하기
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>AIRCTT2 - AI 쿠폰 플랫폼</p>
      </footer>
    </div>
  );
}
