"use client";

import { useEffect, useState } from "react";
import { sentimentService } from "@/services/sentiment.service";
import type { SentimentTopProductsData, ApiError } from "@/types";

interface UseSentimentTopProductsResult {
  topProducts: SentimentTopProductsData | null;
  isLoading: boolean;
  error: ApiError | null;
}

export function useSentimentTopProducts(limit = 5): UseSentimentTopProductsResult {
  const [topProducts, setTopProducts] = useState<SentimentTopProductsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await sentimentService.getTopProducts(limit);
        if (!cancelled) setTopProducts(data);
      } catch (err) {
        if (!cancelled) setError(err as ApiError);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetch();
    return () => { cancelled = true; };
  }, [limit]);

  return { topProducts, isLoading, error };
}
