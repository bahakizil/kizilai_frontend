"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Phone,
  Clock,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Zap,
  Brain,
  Mic,
  Volume2,
  Calendar,
  Download,
  RefreshCcw,
} from "lucide-react";

// Mock chart data
const usageData = [
  { date: "Dec 23", calls: 145, minutes: 487, cost: 42.3 },
  { date: "Dec 24", calls: 132, minutes: 445, cost: 38.7 },
  { date: "Dec 25", calls: 89, minutes: 298, cost: 25.9 },
  { date: "Dec 26", calls: 156, minutes: 523, cost: 45.6 },
  { date: "Dec 27", calls: 178, minutes: 598, cost: 52.1 },
  { date: "Dec 28", calls: 167, minutes: 561, cost: 48.8 },
  { date: "Dec 29", calls: 142, minutes: 476, cost: 41.4 },
];

const latencyData = [
  { label: "P50", ttfa: 320, llm: 245, tts: 180 },
  { label: "P90", ttfa: 480, llm: 380, tts: 290 },
  { label: "P95", ttfa: 620, llm: 490, tts: 380 },
  { label: "P99", ttfa: 890, llm: 720, tts: 520 },
];

const agentComparison = [
  { name: "Customer Support", calls: 456, successRate: 96.2, avgDuration: "3:24" },
  { name: "Sales Assistant", calls: 312, successRate: 92.1, avgDuration: "4:12" },
  { name: "Appointment Booking", calls: 245, successRate: 94.5, avgDuration: "2:45" },
  { name: "Technical Support", calls: 189, successRate: 88.3, avgDuration: "5:32" },
  { name: "Order Status", calls: 82, successRate: 97.1, avgDuration: "2:18" },
];

const costBreakdown = [
  { provider: "Deepgram (STT)", usage: "4,521 min", cost: 45.21, color: "bg-blue-500" },
  { provider: "OpenAI (LLM)", usage: "2.4M tokens", cost: 156.80, color: "bg-violet-500" },
  { provider: "Cartesia (TTS)", usage: "892K chars", cost: 89.20, color: "bg-green-500" },
  { provider: "Twilio (Phone)", usage: "1,284 min", cost: 51.36, color: "bg-orange-500" },
];

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7d");

  const maxCalls = Math.max(...usageData.map(d => d.calls));
  const totalCalls = usageData.reduce((acc, d) => acc + d.calls, 0);
  const totalMinutes = usageData.reduce((acc, d) => acc + d.minutes, 0);
  const totalCost = usageData.reduce((acc, d) => acc + d.cost, 0);

  return (
    <div className="flex flex-col h-full">
      <Header title="Analytics" />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[160px] bg-gray-800 border-gray-700 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-800">
                <SelectItem value="24h">Last 24 hours</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
              <RefreshCcw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
          <Button variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Overview Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Calls</p>
                <p className="text-3xl font-bold text-white mt-1">{totalCalls.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-2 text-green-400 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+12.5% vs last period</span>
                </div>
              </div>
              <div className="w-14 h-14 bg-violet-600/20 rounded-xl flex items-center justify-center">
                <Phone className="w-7 h-7 text-violet-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Minutes</p>
                <p className="text-3xl font-bold text-white mt-1">{totalMinutes.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-2 text-green-400 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+8.2% vs last period</span>
                </div>
              </div>
              <div className="w-14 h-14 bg-blue-600/20 rounded-xl flex items-center justify-center">
                <Clock className="w-7 h-7 text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Avg TTFA</p>
                <p className="text-3xl font-bold text-white mt-1">320ms</p>
                <div className="flex items-center gap-1 mt-2 text-green-400 text-sm">
                  <TrendingDown className="w-4 h-4" />
                  <span>-15ms vs last period</span>
                </div>
              </div>
              <div className="w-14 h-14 bg-green-600/20 rounded-xl flex items-center justify-center">
                <Zap className="w-7 h-7 text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Cost</p>
                <p className="text-3xl font-bold text-white mt-1">${totalCost.toFixed(2)}</p>
                <div className="flex items-center gap-1 mt-2 text-red-400 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+5.3% vs last period</span>
                </div>
              </div>
              <div className="w-14 h-14 bg-orange-600/20 rounded-xl flex items-center justify-center">
                <DollarSign className="w-7 h-7 text-orange-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Usage Chart */}
          <Card className="bg-gray-900 border-gray-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Daily Usage</h3>
              <Tabs defaultValue="calls">
                <TabsList className="bg-gray-800 border-gray-700">
                  <TabsTrigger value="calls" className="data-[state=active]:bg-violet-600 text-xs">
                    Calls
                  </TabsTrigger>
                  <TabsTrigger value="minutes" className="data-[state=active]:bg-violet-600 text-xs">
                    Minutes
                  </TabsTrigger>
                  <TabsTrigger value="cost" className="data-[state=active]:bg-violet-600 text-xs">
                    Cost
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="h-64 flex items-end justify-between gap-2">
              {usageData.map((data) => (
                <div key={data.date} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col items-center gap-1 flex-1 justify-end">
                    <div
                      className="w-full max-w-[48px] bg-violet-600 rounded-t-md hover:bg-violet-500 transition-colors cursor-pointer relative group"
                      style={{ height: `${(data.calls / maxCalls) * 100}%` }}
                    >
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-800 rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        <p className="text-xs text-white">{data.calls} calls</p>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{data.date.split(" ")[1]}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Latency Distribution */}
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-white mb-6">Latency Percentiles</h3>
            <div className="space-y-4">
              {latencyData.map((data) => (
                <div key={data.label} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">{data.label}</span>
                    <span className="text-white font-medium">{data.ttfa}ms total</span>
                  </div>
                  <div className="h-6 bg-gray-800 rounded-lg overflow-hidden flex">
                    <div
                      className="bg-blue-500 flex items-center justify-center text-xs text-white"
                      style={{ width: `${(data.llm / data.ttfa) * 100}%` }}
                    >
                      LLM
                    </div>
                    <div
                      className="bg-green-500 flex items-center justify-center text-xs text-white"
                      style={{ width: `${(data.tts / data.ttfa) * 100}%` }}
                    >
                      TTS
                    </div>
                    <div className="flex-1 bg-violet-500 flex items-center justify-center text-xs text-white">
                      Other
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-gray-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded" />
                <span className="text-xs text-gray-400">LLM</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded" />
                <span className="text-xs text-gray-400">TTS</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-violet-500 rounded" />
                <span className="text-xs text-gray-400">Other</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Agent Comparison */}
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Agent Performance</h3>
            <div className="space-y-3">
              {agentComparison.map((agent, index) => (
                <div
                  key={agent.name}
                  className="flex items-center gap-4 p-3 bg-gray-800/50 rounded-lg"
                >
                  <span className="text-sm font-medium text-gray-500 w-5">{index + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{agent.name}</p>
                    <p className="text-xs text-gray-500">{agent.calls} calls</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white">{agent.successRate}%</p>
                    <p className="text-xs text-gray-500">{agent.avgDuration} avg</p>
                  </div>
                  <div className="w-20">
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-500 rounded-full"
                        style={{ width: `${agent.successRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Cost Breakdown */}
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Cost Breakdown</h3>
            <div className="space-y-4">
              {costBreakdown.map((item) => (
                <div key={item.provider} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded ${item.color}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white">{item.provider}</span>
                      <span className="text-sm font-medium text-white">${item.cost.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{item.usage}</span>
                      <span className="text-xs text-gray-500">
                        {((item.cost / totalCost) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1 bg-gray-800 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${(item.cost / totalCost) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-800">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total Cost</span>
                <span className="text-xl font-bold text-white">
                  ${costBreakdown.reduce((acc, item) => acc + item.cost, 0).toFixed(2)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
