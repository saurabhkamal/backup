"use client";

import { useEffect, useState } from "react";
import { dashboardService } from "@/services/dashboard.service";
import type { TopProductRevenue, ApiError } from "@/types";

export function useTopProductsRevenue(limit = 5) {
  const [data, setData] = useState<TopProductRevenue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    dashboardService
      .getTopProductsRevenue(limit)
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => { if (!cancelled) setError(e as ApiError); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [limit]);

  return { data, isLoading, error };
}
