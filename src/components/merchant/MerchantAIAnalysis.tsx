"use client";

import { Bot, Send, Sparkles, BarChart3, TrendingUp, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAIChat } from "@/hooks/use-ai-chat";
import { cn } from "@/lib/utils";
import { FormEvent, useState } from "react";

export function MerchantAIAnalysis() {
  const { messages, isStreaming, sendMessage } = useAIChat({
    endpoint: "/api/ai/merchant-chat",
  });
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;
    sendMessage(inputValue);
    setInputValue("");
  };

  const quickQuestions = [
    { icon: BarChart3, text: "쿠폰 사용률 분석해줘" },
    { icon: TrendingUp, text: "매출 올리는 방법 알려줘" },
    { icon: Zap, text: "효과적인 쿠폰 전략은?" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="w-6 h-6 text-blue-600" />
          AI 매장 분석
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          AI가 매장 데이터를 분석하고 마케팅 전략을 제안합니다
        </p>
      </div>

      {/* Quick Suggestion Cards */}
      {messages.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickQuestions.map((q) => (
            <Card
              key={q.text}
              className="hover-lift cursor-pointer"
              onClick={() => sendMessage(q.text)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 flex items-center justify-center">
                  <q.icon className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-sm font-medium">{q.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Chat Area */}
      <Card className="h-[500px] flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            AI 어시스턴트
          </CardTitle>
        </CardHeader>
        <ScrollArea className="flex-1 px-4">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              위의 질문을 선택하거나 직접 입력하세요
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-2",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-blue-600" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] p-3 rounded-xl text-sm whitespace-pre-wrap",
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    )}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
                <div className="flex gap-2">
                  <div className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Bot className="w-4 h-4 text-blue-600 animate-pulse" />
                  </div>
                  <div className="bg-muted p-3 rounded-xl rounded-bl-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <form
          onSubmit={handleSubmit}
          className="p-3 border-t flex items-center gap-2"
        >
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="매장 운영에 대해 질문하세요..."
            className="flex-1 text-sm rounded-xl"
            disabled={isStreaming}
          />
          <Button
            type="submit"
            size="icon"
            disabled={isStreaming || !inputValue.trim()}
            className="bg-blue-600 hover:bg-blue-700 rounded-xl"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
