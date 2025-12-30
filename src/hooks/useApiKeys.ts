"use client";

import { useState, useEffect, useCallback } from "react";
import { apiKeysApi, APIKey, APIKeyCreate } from "@/lib/api";

interface UseApiKeysReturn {
  apiKeys: APIKey[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createKey: (data: { name: string; permissions?: string[]; expires_in_days?: number }) => Promise<APIKeyCreate>;
  revokeKey: (id: string) => Promise<void>;
}

export function useApiKeys(): UseApiKeysReturn {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApiKeys = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiKeysApi.list();
      setApiKeys(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch API keys");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApiKeys();
  }, [fetchApiKeys]);

  const createKey = async (data: { name: string; permissions?: string[]; expires_in_days?: number }) => {
    const newKey = await apiKeysApi.create(data);
    await fetchApiKeys();
    return newKey;
  };

  const revokeKey = async (id: string) => {
    await apiKeysApi.revoke(id);
    await fetchApiKeys();
  };

  return { apiKeys, loading, error, refetch: fetchApiKeys, createKey, revokeKey };
}
