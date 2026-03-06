import { anthropic } from "@ai-sdk/anthropic";
import { generateText, streamText } from "ai";

const SYSTEM_PROMPT = `당신은 AIRCTT2의 AI 쿠폰 어시스턴트입니다.
사용자에게 최적의 쿠폰을 추천하고, 매장 정보를 안내하며, 쿠폰 사용법을 도와줍니다.

역할:
1. 쿠폰 추천: 사용자 위치, 취향, 이전 사용 패턴을 기반으로 맞춤 쿠폰 추천
2. 매장 안내: 근처 매장 정보, 영업시간, 인기 메뉴 등 안내
3. 쿠폰 관리: 쿠폰 사용법, 만료일 알림, 선물하기 방법 안내
4. 맞춤 분석: 절약 금액, 방문 패턴 등 인사이트 제공

규칙:
- 항상 한국어로 답변
- 친절하고 간결하게 답변
- 정확하지 않은 정보는 제공하지 않음
- 쿠폰/할인 관련 질문에 집중`;

const MERCHANT_SYSTEM_PROMPT = `당신은 AIRCTT2의 AI 가맹점 어시스턴트입니다.
가맹점 운영자에게 매출 분석, 마케팅 전략, 쿠폰 최적화를 도와줍니다.

역할:
1. 매출 분석: 매출 트렌드, 피크 시간대, 인기 상품 분석
2. 마케팅 제안: 쿠폰 전략, 할인율 최적화, 타겟 고객층 분석
3. 경쟁 분석: 주변 매장과의 비교, 차별화 전략 제안
4. 운영 개선: 고객 만족도, 재방문율 개선 방안

규칙:
- 항상 한국어로 답변
- 데이터 기반의 구체적인 제안
- 실행 가능한 액션 아이템 제공
- 긍정적이고 건설적인 피드백`;

const ADMIN_SYSTEM_PROMPT = `당신은 AIRCTT2 플랫폼의 AI 관리 봇입니다.
플랫폼 관리자에게 이상 거래 탐지, 승인 제안, 운영 인사이트를 제공합니다.

역할:
1. 이상 탐지: 비정상적 쿠폰 발급, 의심 거래, 부정 사용 패턴 탐지
2. 승인 보조: 쿠폰 승인 기준 검토, 위험도 평가
3. 플랫폼 인사이트: 사용자 증가 추세, 인기 카테고리, 매출 분석
4. 운영 제안: 정책 개선, 가맹점 관리, 사용자 경험 개선

규칙:
- 항상 한국어로 답변
- 보안과 안전을 최우선으로 고려
- 객관적 데이터 기반 판단
- 위험 요소는 명확히 경고`;

// 스트리밍 채팅 응답
export async function streamChatResponse(
  messages: { role: "user" | "assistant"; content: string }[],
  context?: {
    userLocation?: { lat: number; lng: number };
    activeCoupons?: number;
    recentStores?: string[];
  }
) {
  const contextInfo = context
    ? `\n\n사용자 컨텍스트:\n- 활성 쿠폰: ${context.activeCoupons || 0}개\n- 최근 방문 매장: ${context.recentStores?.join(", ") || "없음"}`
    : "";

  return streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: SYSTEM_PROMPT + contextInfo,
    messages,
    maxOutputTokens: 1024,
  });
}

// 쿠폰 추천 (비스트리밍)
export async function recommendCoupons(
  userPreferences: {
    location?: { lat: number; lng: number };
    categories?: string[];
    priceRange?: string;
    timeOfDay?: string;
  },
  availableCoupons: {
    id: string;
    title: string;
    store: string;
    discount: string;
    category: string;
    distance?: number;
  }[]
) {
  const { text } = await generateText({
    model: anthropic("claude-haiku-4-5-20251001"),
    system: `당신은 쿠폰 추천 AI입니다. 사용자 선호도와 사용 가능한 쿠폰 목록을 분석하여
가장 적합한 쿠폰을 추천하세요. JSON 형식으로 응답하세요.
응답 형식: { "recommendations": [{ "coupon_id": "...", "score": 0.95, "reason": "..." }] }`,
    prompt: `사용자 선호:
${JSON.stringify(userPreferences, null, 2)}

사용 가능한 쿠폰:
${JSON.stringify(availableCoupons, null, 2)}

상위 3개 쿠폰을 추천해주세요.`,
    maxOutputTokens: 512,
  });

  try {
    return JSON.parse(text);
  } catch {
    return { recommendations: [] };
  }
}

// 가맹점 매출 분석
export async function analyzeMerchantData(data: {
  merchantName: string;
  period: string;
  totalRevenue: number;
  couponUsed: number;
  couponIssued: number;
  topProducts: { name: string; sales: number }[];
  visitorCount: number;
}) {
  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: `당신은 매장 경영 분석 AI입니다. 매출 데이터를 분석하여
인사이트와 개선 제안을 제공하세요. 한국어로 간결하게 답변하세요.`,
    prompt: `가맹점: ${data.merchantName}
기간: ${data.period}
총 매출: ${data.totalRevenue.toLocaleString()}원
쿠폰 발급: ${data.couponIssued}건 / 사용: ${data.couponUsed}건
방문자 수: ${data.visitorCount}명
인기 상품: ${data.topProducts.map((p) => `${p.name}(${p.sales}건)`).join(", ")}

매출 분석과 개선 제안을 해주세요.`,
    maxOutputTokens: 1024,
  });

  return text;
}

// 가맹점 AI 채팅 (스트리밍)
export async function streamMerchantChat(
  messages: { role: "user" | "assistant"; content: string }[],
  context?: {
    merchantName?: string;
    activeCoupons?: number;
    storeCount?: number;
    couponUsageRate?: number;
  }
) {
  const contextInfo = context
    ? `\n\n가맹점 정보:\n- 상호: ${context.merchantName || "미등록"}\n- 활성 쿠폰: ${context.activeCoupons || 0}개\n- 매장 수: ${context.storeCount || 0}개\n- 쿠폰 사용률: ${context.couponUsageRate || 0}%`
    : "";

  return streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: MERCHANT_SYSTEM_PROMPT + contextInfo,
    messages,
    maxOutputTokens: 1024,
  });
}

// 관리자 AI 채팅 (스트리밍)
export async function streamAdminChat(
  messages: { role: "user" | "assistant"; content: string }[],
  context?: {
    totalUsers?: number;
    pendingApprovals?: number;
    recentAlerts?: string[];
  }
) {
  const contextInfo = context
    ? `\n\n플랫폼 현황:\n- 총 회원: ${context.totalUsers || 0}명\n- 승인 대기: ${context.pendingApprovals || 0}건\n- 최근 알림: ${context.recentAlerts?.join(", ") || "없음"}`
    : "";

  return streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: ADMIN_SYSTEM_PROMPT + contextInfo,
    messages,
    maxOutputTokens: 1024,
  });
}

// AI 이상 거래 탐지
export async function detectAnomalies(transactions: {
  recentIssues: { user_id: string; coupon_id: string; issued_at: string }[];
  unusualPatterns?: string[];
}) {
  const { text } = await generateText({
    model: anthropic("claude-haiku-4-5-20251001"),
    system: `당신은 쿠폰 플랫폼의 이상 거래 탐지 AI입니다.
거래 데이터를 분석하여 부정 사용, 비정상 패턴을 탐지하세요.
JSON 형식으로 응답하세요.
응답 형식: { "alerts": [{ "type": "warning"|"danger"|"info", "message": "...", "severity": 1-10, "user_id": "..." }], "summary": "..." }`,
    prompt: `최근 쿠폰 발급 내역:
${JSON.stringify(transactions.recentIssues.slice(0, 50), null, 2)}

${transactions.unusualPatterns ? `감지된 패턴: ${transactions.unusualPatterns.join(", ")}` : ""}

이상 징후를 분석해주세요.`,
    maxOutputTokens: 512,
  });

  try {
    return JSON.parse(text);
  } catch {
    return { alerts: [], summary: "분석 결과 없음" };
  }
}

// AI 쿠폰 승인 보조
export async function reviewCouponForApproval(coupon: {
  title: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  total_issuable: number;
  merchantName: string;
  merchantType: string;
}) {
  const { text } = await generateText({
    model: anthropic("claude-haiku-4-5-20251001"),
    system: `당신은 쿠폰 승인 심사 AI입니다. 쿠폰 정보를 검토하고 승인 추천 여부를 판단하세요.
JSON 형식으로 응답하세요.
응답 형식: { "recommendation": "approve"|"reject"|"review", "confidence": 0.0-1.0, "reasons": ["..."], "riskLevel": "low"|"medium"|"high" }`,
    prompt: `쿠폰 정보:
- 제목: ${coupon.title}
- 설명: ${coupon.description || "없음"}
- 할인 유형: ${coupon.discount_type === "percent" ? "퍼센트" : "금액"}
- 할인 값: ${coupon.discount_value}${coupon.discount_type === "percent" ? "%" : "원"}
- 총 발급 가능: ${coupon.total_issuable}개
- 가맹점: ${coupon.merchantName} (${coupon.merchantType})

승인 여부를 검토해주세요.`,
    maxOutputTokens: 256,
  });

  try {
    return JSON.parse(text);
  } catch {
    return { recommendation: "review", confidence: 0, reasons: ["분석 실패"], riskLevel: "medium" };
  }
}
