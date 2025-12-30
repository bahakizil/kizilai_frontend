"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { api } from "@/lib/api";
import { getSupabase } from "@/lib/supabase/client";

export interface VoiceMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  audioUrl?: string;
  metrics?: {
    stt_ms?: number;
    llm_ms?: number;
    tts_ms?: number;
    ttfa_ms?: number;
  };
  functionCall?: {
    name: string;
    args: Record<string, unknown>;
    result?: unknown;
  };
}

export interface VoiceMetrics {
  totalMessages: number;
  avgTtfa: number;
  avgLlm: number;
  avgTts: number;
  functionCalls: number;
}

interface UseVoiceReturn {
  isConnected: boolean;
  isConnecting: boolean;
  isMuted: boolean;
  messages: VoiceMessage[];
  metrics: VoiceMetrics;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  toggleMute: () => void;
  reset: () => void;
}

export function useVoice(agentId: string): UseVoiceReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  // Calculate metrics from messages
  const metrics: VoiceMetrics = {
    totalMessages: messages.length,
    avgTtfa: messages.filter(m => m.metrics?.ttfa_ms).reduce((acc, m) => acc + (m.metrics?.ttfa_ms || 0), 0) /
      (messages.filter(m => m.metrics?.ttfa_ms).length || 1),
    avgLlm: messages.filter(m => m.metrics?.llm_ms).reduce((acc, m) => acc + (m.metrics?.llm_ms || 0), 0) /
      (messages.filter(m => m.metrics?.llm_ms).length || 1),
    avgTts: messages.filter(m => m.metrics?.tts_ms).reduce((acc, m) => acc + (m.metrics?.tts_ms || 0), 0) /
      (messages.filter(m => m.metrics?.tts_ms).length || 1),
    functionCalls: messages.filter(m => m.functionCall).length,
  };

  const getAuthToken = async (): Promise<string | null> => {
    try {
      const supabase = getSupabase();
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token || null;
    } catch {
      return null;
    }
  };

  const connect = useCallback(async () => {
    if (isConnected || isConnecting) return;

    try {
      setIsConnecting(true);
      setError(null);

      // Get auth token
      const token = await getAuthToken();

      // Build WebSocket URL with auth
      const wsUrl = api.getWsUrl(agentId);
      const urlWithAuth = token ? `${wsUrl}?token=${token}` : wsUrl;

      // Create WebSocket connection
      const ws = new WebSocket(urlWithAuth);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        startAudioCapture();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleWebSocketMessage(data);
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err);
        }
      };

      ws.onerror = (event) => {
        console.error("WebSocket error:", event);
        setError("Connection error");
        setIsConnecting(false);
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        stopAudioCapture();
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect");
      setIsConnecting(false);
    }
  }, [agentId, isConnected, isConnecting]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    stopAudioCapture();
    setIsConnected(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newMuted = !prev;
      // Mute/unmute the audio stream
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getAudioTracks().forEach(track => {
          track.enabled = !newMuted;
        });
      }
      return newMuted;
    });
  }, []);

  const reset = useCallback(() => {
    disconnect();
    setMessages([]);
    setError(null);
  }, [disconnect]);

  const handleWebSocketMessage = (data: {
    type: string;
    content?: string;
    audio?: string;
    metrics?: VoiceMessage["metrics"];
    function_call?: VoiceMessage["functionCall"];
    role?: "user" | "assistant";
  }) => {
    switch (data.type) {
      case "transcript":
        // User speech transcribed
        if (data.content) {
          const message: VoiceMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: data.content,
            timestamp: new Date(),
            metrics: data.metrics,
          };
          setMessages(prev => [...prev, message]);
        }
        break;

      case "response":
        // Assistant response
        if (data.content) {
          const message: VoiceMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.content,
            timestamp: new Date(),
            metrics: data.metrics,
            functionCall: data.function_call,
          };
          setMessages(prev => [...prev, message]);
        }
        break;

      case "audio":
        // Play audio response
        if (data.audio) {
          playAudio(data.audio);
        }
        break;

      case "error":
        setError(data.content || "Unknown error");
        break;
    }
  };

  const startAudioCapture = async () => {
    try {
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      mediaStreamRef.current = stream;

      // Create audio context
      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      // Create source from stream
      const source = audioContext.createMediaStreamSource(stream);

      // Create processor for capturing audio
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (event) => {
        if (!isMuted && wsRef.current?.readyState === WebSocket.OPEN) {
          const inputData = event.inputBuffer.getChannelData(0);
          // Convert to 16-bit PCM
          const pcmData = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) {
            pcmData[i] = Math.max(-32768, Math.min(32767, inputData[i] * 32768));
          }
          // Send to WebSocket
          wsRef.current.send(pcmData.buffer);
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);
    } catch (err) {
      setError("Microphone access denied");
      console.error("Failed to start audio capture:", err);
    }
  };

  const stopAudioCapture = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const playAudio = (base64Audio: string) => {
    try {
      const audioData = atob(base64Audio);
      const arrayBuffer = new ArrayBuffer(audioData.length);
      const view = new Uint8Array(arrayBuffer);
      for (let i = 0; i < audioData.length; i++) {
        view[i] = audioData.charCodeAt(i);
      }

      const audioContext = new AudioContext();
      audioContext.decodeAudioData(arrayBuffer, (buffer) => {
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
      });
    } catch (err) {
      console.error("Failed to play audio:", err);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    isConnecting,
    isMuted,
    messages,
    metrics,
    error,
    connect,
    disconnect,
    toggleMute,
    reset,
  };
}
