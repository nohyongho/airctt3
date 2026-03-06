"use client";

import { useState, useCallback } from "react";
import type { ApiResponse } from "@/types";

// 범용 API 호출 훅
export function useApi<T = unknown>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (url: string, options?: RequestInit): Promise<T | null> => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(url, {
          headers: { "Content-Type": "application/json" },
          ...options,
        });

        const json: ApiResponse<T> = await res.json();

        if (!res.ok || !json.success) {
          const errMsg = json.error || `Error ${res.status}`;
          setError(errMsg);
          return null;
        }

        setData(json.data ?? null);
        return json.data ?? null;
      } catch (err) {
        const errMsg =
          err instanceof Error ? err.message : "네트워크 오류가 발생했습니다";
        setError(errMsg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const get = useCallback(
    (url: string) => execute(url),
    [execute]
  );

  const post = useCallback(
    (url: string, body: unknown) =>
      execute(url, { method: "POST", body: JSON.stringify(body) }),
    [execute]
  );

  const put = useCallback(
    (url: string, body: unknown) =>
      execute(url, { method: "PUT", body: JSON.stringify(body) }),
    [execute]
  );

  const del = useCallback(
    (url: string, body: unknown) =>
      execute(url, { method: "DELETE", body: JSON.stringify(body) }),
    [execute]
  );

  return { data, loading, error, get, post, put, del, execute };
}
