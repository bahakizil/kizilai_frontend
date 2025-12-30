"use client";

import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bot,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Settings,
  ArrowLeft,
  Volume2,
  Clock,
  Zap,
  Brain,
  MessageSquare,
  RotateCcw,
  Bug,
  User,
  AlertCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useVoice, VoiceMessage } from "@/hooks";
import { useAgent } from "@/hooks";

export default function TestConsolePage() {
  const params = useParams();
  const agentId = params.id as string;

  // Fetch agent info
  const { agent, loading: agentLoading, error: agentError } = useAgent(agentId);

  // Voice hook
  const {
    isConnected,
    isConnecting,
    isMuted,
    messages,
    metrics,
    error: voiceError,
    connect,
    disconnect,
    toggleMute,
    reset,
  } = useVoice(agentId);

  const [callDuration, setCallDuration] = useState(0);
  const [debugMode, setDebugMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Call timer
  useEffect(() => {
    if (isConnected) {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isConnected]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartCall = async () => {
    setCallDuration(0);
    await connect();
  };

  const handleEndCall = () => {
    disconnect();
  };

  const handleReset = () => {
    reset();
    setCallDuration(0);
  };

  if (agentLoading) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Test Console" />
        <div className="flex-1 overflow-hidden">
          <div className="border-b border-gray-800 bg-gray-900/50 px-6 py-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-5 w-5 bg-gray-800" />
              <Skeleton className="h-10 w-10 rounded-lg bg-gray-800" />
              <div>
                <Skeleton className="h-6 w-40 bg-gray-800 mb-2" />
                <Skeleton className="h-4 w-24 bg-gray-800" />
              </div>
            </div>
          </div>
          <div className="flex h-[calc(100%-73px)]">
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (agentError) {
    return (
      <div className="flex flex-col h-full">
        <Header title="Test Console" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">Failed to load agent</h3>
            <p className="text-gray-500 mb-4">{agentError}</p>
            <Link href="/agents">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Agents
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <Header title="Test Console" />

      <div className="flex-1 overflow-hidden">
        {/* Sub Header */}
        <div className="border-b border-gray-800 bg-gray-900/50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/agents/${params.id}/builder`} className="text-gray-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-600/20 rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-violet-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">{agent?.name || "Agent"}</h2>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={cn(
                      isConnected ? "border-green-500 text-green-400" : "border-gray-600 text-gray-400"
                    )}>
                      {isConnecting ? "Connecting..." : isConnected ? "Connected" : "Disconnected"}
                    </Badge>
                    {isConnected && (
                      <span className="text-sm text-gray-400">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {formatDuration(callDuration)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDebugMode(!debugMode)}
                className={cn(
                  "border-gray-700",
                  debugMode ? "text-violet-400 border-violet-500" : "text-gray-400 hover:text-white"
                )}
              >
                <Bug className="w-4 h-4 mr-2" />
                Debug
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="border-gray-700 text-gray-400 hover:text-white"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
              <Link href={`/agents/${params.id}/builder`}>
                <Button variant="outline" size="sm" className="border-gray-700 text-gray-400 hover:text-white">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex h-[calc(100%-73px)]">
          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {/* Error Banner */}
            {voiceError && (
              <div className="p-4 bg-red-900/20 border-b border-red-800">
                <p className="text-red-400 text-sm">{voiceError}</p>
              </div>
            )}

            {/* Messages */}
            <ScrollArea className="flex-1 p-6" ref={scrollRef}>
              <div className="space-y-4 max-w-3xl mx-auto">
                {messages.length === 0 && !isConnected && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageSquare className="w-8 h-8 text-gray-600" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">Start a test conversation</h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Click the &quot;Start Call&quot; button below to begin testing your voice agent.
                    </p>
                  </div>
                )}

                {messages.map((message: VoiceMessage) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-3",
                      message.role === "user" && "flex-row-reverse"
                    )}
                  >
                    {/* Avatar */}
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                      message.role === "assistant" ? "bg-violet-600/20" : "bg-gray-700"
                    )}>
                      {message.role === "assistant" ? (
                        <Bot className="w-4 h-4 text-violet-400" />
                      ) : (
                        <User className="w-4 h-4 text-gray-400" />
                      )}
                    </div>

                    {/* Message Content */}
                    <div className={cn(
                      "flex-1 max-w-[80%]",
                      message.role === "user" && "flex flex-col items-end"
                    )}>
                      <div className={cn(
                        "rounded-lg p-4",
                        message.role === "assistant"
                          ? "bg-gray-800 text-white"
                          : "bg-violet-600 text-white"
                      )}>
                        <p className="text-sm">{message.content}</p>
                      </div>

                      {/* Function Call */}
                      {message.functionCall && debugMode && (
                        <div className="mt-2 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Zap className="w-3 h-3 text-blue-400" />
                            <span className="text-xs text-blue-400 font-medium">
                              Function: {message.functionCall.name}
                            </span>
                          </div>
                          <pre className="text-xs text-gray-400 overflow-x-auto">
                            {JSON.stringify(message.functionCall.result, null, 2)}
                          </pre>
                        </div>
                      )}

                      {/* Metrics */}
                      {debugMode && message.metrics && (
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                          {message.metrics.stt_ms && (
                            <span className="flex items-center gap-1">
                              <Mic className="w-3 h-3" />
                              {message.metrics.stt_ms}ms
                            </span>
                          )}
                          {message.metrics.llm_ms && (
                            <span className="flex items-center gap-1">
                              <Brain className="w-3 h-3" />
                              {message.metrics.llm_ms}ms
                            </span>
                          )}
                          {message.metrics.tts_ms && (
                            <span className="flex items-center gap-1">
                              <Volume2 className="w-3 h-3" />
                              {message.metrics.tts_ms}ms
                            </span>
                          )}
                          {message.metrics.ttfa_ms && (
                            <span className="flex items-center gap-1 text-violet-400">
                              <Zap className="w-3 h-3" />
                              TTFA: {message.metrics.ttfa_ms}ms
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Call Controls */}
            <div className="border-t border-gray-800 p-6 bg-gray-900/50">
              <div className="flex items-center justify-center gap-4">
                {!isConnected ? (
                  <Button
                    size="lg"
                    onClick={handleStartCall}
                    disabled={isConnecting}
                    className="bg-green-600 hover:bg-green-700 h-14 px-8 rounded-full"
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Phone className="w-5 h-5 mr-2" />
                        Start Call
                      </>
                    )}
                  </Button>
                ) : (
                  <>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={toggleMute}
                      className={cn(
                        "h-14 w-14 rounded-full border-gray-700",
                        isMuted && "bg-red-500/20 border-red-500 text-red-400"
                      )}
                    >
                      {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </Button>
                    <Button
                      size="lg"
                      onClick={handleEndCall}
                      className="bg-red-600 hover:bg-red-700 h-14 px-8 rounded-full"
                    >
                      <PhoneOff className="w-5 h-5 mr-2" />
                      End Call
                    </Button>
                  </>
                )}
              </div>
              <p className="text-center text-sm text-gray-500 mt-3">
                {isConnected
                  ? "Click the microphone to mute/unmute"
                  : "Click to start a test conversation with your agent"}
              </p>
            </div>
          </div>

          {/* Metrics Panel */}
          <div className="w-80 border-l border-gray-800 bg-gray-900/30 p-4 hidden lg:block">
            <Tabs defaultValue="metrics">
              <TabsList className="w-full bg-gray-800 border-gray-700">
                <TabsTrigger value="metrics" className="flex-1 data-[state=active]:bg-violet-600">
                  Metrics
                </TabsTrigger>
                <TabsTrigger value="config" className="flex-1 data-[state=active]:bg-violet-600">
                  Config
                </TabsTrigger>
              </TabsList>

              <TabsContent value="metrics" className="space-y-4 mt-4">
                {/* Latency Card */}
                <Card className="bg-gray-800/50 border-gray-700 p-4">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Latency</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">TTFA</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-violet-500 rounded-full"
                            style={{ width: `${Math.min((metrics.avgTtfa / 1000) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm text-white w-16 text-right">
                          {metrics.avgTtfa.toFixed(0)}ms
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">LLM</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${Math.min((metrics.avgLlm / 1000) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm text-white w-16 text-right">
                          {metrics.avgLlm.toFixed(0)}ms
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">TTS</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${Math.min((metrics.avgTts / 1000) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm text-white w-16 text-right">
                          {metrics.avgTts.toFixed(0)}ms
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Session Stats */}
                <Card className="bg-gray-800/50 border-gray-700 p-4">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Session Stats</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-800 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{metrics.totalMessages}</p>
                      <p className="text-xs text-gray-500">Messages</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{formatDuration(callDuration)}</p>
                      <p className="text-xs text-gray-500">Duration</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{metrics.functionCalls}</p>
                      <p className="text-xs text-gray-500">Functions</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">0</p>
                      <p className="text-xs text-gray-500">RAG Chunks</p>
                    </div>
                  </div>
                </Card>

                {/* Cost Estimate */}
                <Card className="bg-gray-800/50 border-gray-700 p-4">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Cost Estimate</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">STT</span>
                      <span className="text-white">$0.00</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">LLM</span>
                      <span className="text-white">$0.00</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">TTS</span>
                      <span className="text-white">$0.00</span>
                    </div>
                    <div className="border-t border-gray-700 pt-2 mt-2 flex items-center justify-between">
                      <span className="text-gray-400 font-medium">Total</span>
                      <span className="text-white font-bold">$0.00</span>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="config" className="space-y-4 mt-4">
                <Card className="bg-gray-800/50 border-gray-700 p-4">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Agent Config</h4>
                  {agent && (
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Language</span>
                        <span className="text-white">
                          {agent.language === "tr" ? "Turkish" : agent.language === "en" ? "English" : agent.language}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Voice</span>
                        <span className="text-white capitalize">{agent.voice_id}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">STT</span>
                        <span className="text-white">{agent.stt_provider} {agent.stt_model}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">LLM</span>
                        <span className="text-white">{agent.llm_model}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">TTS</span>
                        <span className="text-white">{agent.tts_provider} {agent.tts_model}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Temperature</span>
                        <span className="text-white">{agent.llm_temperature}</span>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
