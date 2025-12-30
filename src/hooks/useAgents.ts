"use client";

import { useState, useEffect, useCallback } from "react";
import { agentsApi, Agent, AgentCreate, AgentUpdate } from "@/lib/api";

interface UseAgentsReturn {
  agents: Agent[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

interface UseAgentReturn {
  agent: Agent | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  update: (data: AgentUpdate) => Promise<void>;
  updating: boolean;
}

export function useAgents(): UseAgentsReturn {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAgents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await agentsApi.list();
      setAgents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch agents");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  return { agents, loading, error, refetch: fetchAgents };
}

export function useAgent(id: string): UseAgentReturn {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const fetchAgent = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await agentsApi.get(id);
      setAgent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch agent");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const updateAgent = useCallback(async (data: AgentUpdate) => {
    if (!id) return;
    try {
      setUpdating(true);
      setError(null);
      const updated = await agentsApi.update(id, data);
      setAgent(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update agent");
      throw err;
    } finally {
      setUpdating(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAgent();
  }, [fetchAgent]);

  return { agent, loading, error, refetch: fetchAgent, update: updateAgent, updating };
}

export function useCreateAgent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (data: AgentCreate): Promise<Agent> => {
    try {
      setLoading(true);
      setError(null);
      const agent = await agentsApi.create(data);
      return agent;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create agent";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { create, loading, error };
}

export function useDeleteAgent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteAgent = useCallback(async (id: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      await agentsApi.delete(id);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete agent";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteAgent, loading, error };
}
