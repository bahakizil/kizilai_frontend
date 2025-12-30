/**
 * API Client for Backend Communication
 * Automatically includes auth token from Supabase session
 */

import { getSupabase } from './supabase/client'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1'

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async getAuthToken(): Promise<string | null> {
    if (typeof window === 'undefined') return null
    try {
      const supabase = getSupabase()
      const { data: { session } } = await supabase.auth.getSession()
      return session?.access_token || null
    } catch {
      return null
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { params, ...fetchOptions } = options

    // Build URL with params
    let url = `${this.baseUrl}${endpoint}`
    if (params) {
      const searchParams = new URLSearchParams(params)
      url += `?${searchParams.toString()}`
    }

    // Get auth token
    const token = await this.getAuthToken()

    // Set headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Merge existing headers
    if (fetchOptions.headers) {
      const existingHeaders = fetchOptions.headers as Record<string, string>
      Object.assign(headers, existingHeaders)
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(error.detail || `HTTP ${response.status}`)
    }

    // Handle empty responses (204 No Content)
    if (response.status === 204) return {} as T

    const text = await response.text()
    if (!text) return {} as T

    return JSON.parse(text)
  }

  // HTTP Methods
  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params })
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  // WebSocket URL
  getWsUrl(agentId: string): string {
    const wsBase = this.baseUrl.replace('http', 'ws').replace('/api/v1', '')
    return `${wsBase}/ws/${agentId}`
  }
}

// Export singleton instance
export const api = new ApiClient(API_URL)

// Type definitions for API responses
export interface Agent {
  id: string
  workspace_id: string
  name: string
  description?: string
  status: 'draft' | 'active' | 'paused' | 'archived'
  is_active: boolean
  system_prompt: string
  first_message?: string
  language: string
  voice_provider: string
  voice_id: string
  voice_speed: number
  voice_pitch: number
  voice_emotion: string
  stt_provider: string
  stt_model: string
  llm_provider: string
  llm_model: string
  llm_temperature: number
  tts_provider: string
  tts_model: string
  max_duration_seconds: number
  silence_timeout_seconds: number
  interrupt_enabled: boolean
  total_calls: number
  total_minutes: number
  success_rate: number
  created_at?: string
  updated_at?: string
}

export interface AgentCreate {
  name: string
  description?: string
  system_prompt: string
  first_message?: string
  language?: string
  voice_id?: string
  voice_speed?: number
  voice_pitch?: number
  voice_emotion?: string
  stt_provider?: string
  stt_model?: string
  llm_provider?: string
  llm_model?: string
  llm_temperature?: number
  tts_provider?: string
  tts_model?: string
}

export interface AgentUpdate extends Partial<AgentCreate> {
  status?: 'draft' | 'active' | 'paused' | 'archived'
  is_active?: boolean
}

export interface Call {
  id: string
  workspace_id: string
  agent_id?: string
  channel: 'web' | 'phone' | 'api'
  caller_id?: string
  caller_phone?: string
  caller_name?: string
  status: 'active' | 'completed' | 'failed' | 'transferred' | 'voicemail'
  end_reason?: string
  duration_seconds?: number
  message_count: number
  stt_seconds: number
  llm_tokens: number
  tts_characters: number
  avg_ttfa_ms?: number
  avg_llm_ms?: number
  avg_tts_ms?: number
  cost_cents: number
  user_rating?: number
  sentiment?: 'positive' | 'neutral' | 'negative'
  summary?: string
  started_at: string
  ended_at?: string
}

export interface Message {
  id: string
  call_id: string
  role: 'user' | 'assistant' | 'system' | 'function'
  content?: string
  audio_url?: string
  stt_ms?: number
  llm_ms?: number
  tts_ms?: number
  ttfa_ms?: number
  function_name?: string
  function_args?: Record<string, unknown>
  function_result?: Record<string, unknown>
  rag_chunks?: Array<{ content: string; score: number }>
  was_interrupted: boolean
  created_at: string
}

export interface CallStats {
  total_calls: number
  total_minutes: number
  avg_duration: number
  success_rate: number
  total_cost_cents: number
}

export interface DailyStats {
  date: string
  calls: number
  minutes: number
}

export interface UsageStats {
  daily: DailyStats[]
}

export interface Workspace {
  id: string
  name: string
  slug: string
  logo_url?: string
  plan: 'free' | 'pro' | 'business' | 'enterprise'
  created_at: string
}

// API Methods
export const agentsApi = {
  list: () => api.get<Agent[]>('/agents'),
  get: (id: string) => api.get<Agent>(`/agents/${id}`),
  create: (data: AgentCreate) => api.post<Agent>('/agents', data),
  update: (id: string, data: AgentUpdate) => api.patch<Agent>(`/agents/${id}`, data),
  delete: (id: string) => api.delete(`/agents/${id}`),
  duplicate: (id: string) => api.post<Agent>(`/agents/${id}/duplicate`),
}

export const callsApi = {
  list: (params?: { agent_id?: string; status?: string; channel?: string; limit?: number; offset?: number }) =>
    api.get<Call[]>('/calls', params as Record<string, string>),
  get: (id: string) => api.get<Call>(`/calls/${id}`),
  getMessages: (id: string) => api.get<Message[]>(`/calls/${id}/messages`),
  getStats: (params?: { agent_id?: string }) =>
    api.get<CallStats>('/calls/stats', params as Record<string, string>),
  getUsage: (period: 'week' | 'month' | 'year' = 'week') =>
    api.get<UsageStats>('/calls/usage', { period }),
  rate: (id: string, rating: number) =>
    api.post(`/calls/${id}/rate?rating=${rating}`),
}

export const workspacesApi = {
  list: () => api.get<Workspace[]>('/workspaces'),
  get: (id: string) => api.get<Workspace>(`/workspaces/${id}`),
  create: (data: { name: string; slug: string }) => api.post<Workspace>('/workspaces', data),
  update: (id: string, data: Partial<Workspace>) => api.patch<Workspace>(`/workspaces/${id}`, data),
}

// Phone Numbers
export interface PhoneNumber {
  id: string
  workspace_id: string
  agent_id?: string
  phone_number: string
  twilio_sid?: string
  country: string
  capabilities: { voice: boolean; sms: boolean }
  monthly_cost_cents: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PhoneNumberStats {
  total_numbers: number
  active_numbers: number
  inbound_calls_this_month: number
  outbound_calls_this_month: number
}

export const phoneNumbersApi = {
  list: (params?: { is_active?: boolean; country?: string }) =>
    api.get<PhoneNumber[]>('/phone-numbers', params as Record<string, string>),
  get: (id: string) => api.get<PhoneNumber>(`/phone-numbers/${id}`),
  getStats: () => api.get<PhoneNumberStats>('/phone-numbers/stats'),
  create: (data: { phone_number: string; country?: string; agent_id?: string }) =>
    api.post<PhoneNumber>('/phone-numbers', data),
  update: (id: string, data: { agent_id?: string; is_active?: boolean }) =>
    api.patch<PhoneNumber>(`/phone-numbers/${id}`, data),
  delete: (id: string) => api.delete(`/phone-numbers/${id}`),
}

// API Keys
export interface APIKey {
  id: string
  name: string
  key_prefix: string
  permissions: string[]
  rate_limit_per_minute: number
  last_used_at?: string
  expires_at?: string
  is_active: boolean
  created_at: string
}

export interface APIKeyCreate {
  id: string
  name: string
  key: string
  key_prefix: string
  permissions: string[]
  expires_at?: string
  created_at: string
}

export const apiKeysApi = {
  list: () => api.get<APIKey[]>('/api-keys'),
  get: (id: string) => api.get<APIKey>(`/api-keys/${id}`),
  create: (data: { name: string; permissions?: string[]; expires_in_days?: number }) =>
    api.post<APIKeyCreate>('/api-keys', data),
  revoke: (id: string) => api.delete(`/api-keys/${id}`),
}
