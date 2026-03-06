"use client";

import { useEffect, useState } from "react";
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Bot,
  Activity,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface AnomalyAlert {
  type: string;
  message: string;
  severity: string;
  user_id?: string;
}

export function AdminSecurityPage() {
  const [alerts, setAlerts] = useState<AnomalyAlert[]>([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  const runAnomalyCheck = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/anomaly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (json.success) {
        setAlerts(json.data.alerts || []);
        setSummary(json.data.summary || "");
        setChecked(true);
      }
    } catch {
      // error handled silently
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6" />
            보안
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            AI 기반 이상 거래 탐지 및 보안 모니터링
          </p>
        </div>
        <Button onClick={runAnomalyCheck} disabled={loading}>
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Bot className="w-4 h-4 mr-2" />
          )}
          AI 보안 검사
        </Button>
      </div>

      {/* Security Status */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <Activity className="w-6 h-6 mx-auto mb-2 text-green-600" />
            <p className="text-sm font-medium">시스템 상태</p>
            <Badge className="bg-green-100 text-green-700 mt-1">정상</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-yellow-600" />
            <p className="text-sm font-medium">감지된 위험</p>
            <p className="text-xl font-bold mt-1">
              {alerts.filter((a) => a.severity === "high").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="w-6 h-6 mx-auto mb-2 text-blue-600" />
            <p className="text-sm font-medium">모니터링</p>
            <Badge className="bg-blue-100 text-blue-700 mt-1">AI 활성</Badge>
          </CardContent>
        </Card>
      </div>

      {/* AI Summary */}
      {summary && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bot className="w-4 h-4 text-blue-600" />
              AI 보안 분석 요약
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {summary}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            보안 알림
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!checked ? (
            <div className="text-center py-12 text-muted-foreground">
              <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">
                AI 보안 검사를 실행하여 이상 거래를 탐지하세요
              </p>
            </div>
          ) : alerts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <p className="text-sm">이상 거래가 감지되지 않았습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-lg border"
                >
                  <AlertTriangle
                    className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      alert.severity === "high"
                        ? "text-red-500"
                        : alert.severity === "medium"
                          ? "text-yellow-500"
                          : "text-blue-500"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{alert.type}</p>
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity === "high"
                          ? "위험"
                          : alert.severity === "medium"
                            ? "주의"
                            : "정보"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {alert.message}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
