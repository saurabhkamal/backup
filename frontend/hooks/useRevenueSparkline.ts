"use client";

import { useEffect, useState } from "react";
import { dashboardService } from "@/services/dashboard.service";
import type { SparklinePoint, ApiError } from "@/types";

export function useRevenueSparkline(days = 30) {
  const [data, setData] = useState<SparklinePoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    dashboardService
      .getRevenueSparkline(days)
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => { if (!cancelled) setError(e as ApiError); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [days]);

  return { data, isLoading, error };
}
