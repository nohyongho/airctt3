"use client";

import { useState } from "react";
import {
  Bot,
  Send,
  Loader2,
  Sparkles,
  Shield,
  BarChart3,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const quickQuestions = [
  { icon: Shield, label: "보안 현황", q: "현재 플랫폼 보안 상태를 분석해줘" },
  { icon: BarChart3, label: "성과 분석", q: "이번 주 플랫폼 성과를 요약해줘" },
  { icon: AlertTriangle, label: "이상 탐지", q: "최근 이상 거래나 의심스러운 활동이 있어?" },
];

export function AdminAIMonitorPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/admin-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error("Failed");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantText = "";
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        assistantText += chunk;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: assistantText,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "죄송합니다. 오류가 발생했습니다." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="w-6 h-6" />
          AI 모니터
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          AI 관리자 봇과 대화하며 플랫폼을 모니터링합니다
        </p>
      </div>

      {/* Quick Questions */}
      {messages.length === 0 && (
        <div className="grid grid-cols-3 gap-3">
          {quickQuestions.map((qq) => (
            <Card
              key={qq.label}
              className="cursor-pointer hover:border-red-300 transition-colors"
              onClick={() => sendMessage(qq.q)}
            >
              <CardContent className="p-4 text-center">
                <qq.icon className="w-6 h-6 mx-auto mb-2 text-red-600" />
                <p className="text-sm font-medium">{qq.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="space-y-3 min-h-[300px]">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-red-600 text-white rounded-br-sm"
                  : "bg-muted rounded-bl-sm"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex items-center gap-1 mb-1 text-xs text-red-600 font-medium">
                  <Sparkles className="w-3 h-3" />
                  AI 관리자 봇
                </div>
              )}
              <p className="whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-background pt-2 pb-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="AI 관리자 봇에게 질문하세요..."
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
