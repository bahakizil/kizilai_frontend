"use client";

import { useState, useEffect, useCallback } from "react";
import { phoneNumbersApi, PhoneNumber, PhoneNumberStats } from "@/lib/api";

interface UsePhoneNumbersReturn {
  phoneNumbers: PhoneNumber[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UsePhoneNumberStatsReturn {
  stats: PhoneNumberStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePhoneNumbers(params?: {
  is_active?: boolean;
  country?: string;
}): UsePhoneNumbersReturn {
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPhoneNumbers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await phoneNumbersApi.list(params);
      setPhoneNumbers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch phone numbers");
    } finally {
      setLoading(false);
    }
  }, [params?.is_active, params?.country]);

  useEffect(() => {
    fetchPhoneNumbers();
  }, [fetchPhoneNumbers]);

  return { phoneNumbers, loading, error, refetch: fetchPhoneNumbers };
}

export function usePhoneNumberStats(): UsePhoneNumberStatsReturn {
  const [stats, setStats] = useState<PhoneNumberStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await phoneNumbersApi.getStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch phone number stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}
