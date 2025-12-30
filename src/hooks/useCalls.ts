"use client";

import { useState, useEffect, useCallback } from "react";
import { callsApi, Call, CallStats, Message, UsageStats } from "@/lib/api";

interface UseCallsReturn {
  calls: Call[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UseCallStatsReturn {
  stats: CallStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UseCallReturn {
  call: Call | null;
  messages: Message[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useCalls(params?: {
  agent_id?: string;
  status?: string;
  channel?: string;
  limit?: number;
  offset?: number;
}): UseCallsReturn {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCalls = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await callsApi.list(params);
      setCalls(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch calls");
    } finally {
      setLoading(false);
    }
  }, [params?.agent_id, params?.status, params?.channel, params?.limit, params?.offset]);

  useEffect(() => {
    fetchCalls();
  }, [fetchCalls]);

  return { calls, loading, error, refetch: fetchCalls };
}

export function useCallStats(agentId?: string): UseCallStatsReturn {
  const [stats, setStats] = useState<CallStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await callsApi.getStats(agentId ? { agent_id: agentId } : undefined);
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch stats");
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}

export function useCall(id: string): UseCallReturn {
  const [call, setCall] = useState<Call | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCall = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const [callData, messagesData] = await Promise.all([
        callsApi.get(id),
        callsApi.getMessages(id),
      ]);
      setCall(callData);
      setMessages(messagesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch call");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCall();
  }, [fetchCall]);

  return { call, messages, loading, error, refetch: fetchCall };
}

interface UseUsageStatsReturn {
  stats: UsageStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useUsageStats(period: 'week' | 'month' | 'year' = 'week'): UseUsageStatsReturn {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await callsApi.getUsage(period);
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch usage stats");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}
