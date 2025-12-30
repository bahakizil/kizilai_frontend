"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, TrendingUp, TrendingDown } from "lucide-react";
import Link from "next/link";
import { useAgents } from "@/hooks";

export function TopAgents() {
  const { agents, loading, error } = useAgents();

  // Sort agents by total_calls and take top 5
  const topAgents = [...agents]
    .sort((a, b) => b.total_calls - a.total_calls)
    .slice(0, 5);

  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-6 w-24 bg-gray-800" />
          <Skeleton className="h-4 w-16 bg-gray-800" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50">
              <Skeleton className="h-5 w-5 bg-gray-700" />
              <Skeleton className="h-9 w-9 rounded-full bg-gray-700" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 bg-gray-700 mb-2" />
                <Skeleton className="h-3 w-24 bg-gray-700" />
              </div>
              <div className="text-right">
                <Skeleton className="h-4 w-12 bg-gray-700 mb-1" />
                <Skeleton className="h-3 w-10 bg-gray-700" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="text-center py-8">
          <p className="text-red-400">Failed to load agents</p>
          <p className="text-sm text-gray-500 mt-1">{error}</p>
        </div>
      </Card>
    );
  }

  if (topAgents.length === 0) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Top Agents</h3>
          <Link href="/agents" className="text-sm text-violet-400 hover:text-violet-300">
            View all
          </Link>
        </div>
        <div className="text-center py-8">
          <Bot className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No agents yet</p>
          <Link href="/agents/new" className="text-sm text-violet-400 hover:text-violet-300 mt-2 block">
            Create your first agent
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Top Agents</h3>
        <Link href="/agents" className="text-sm text-violet-400 hover:text-violet-300">
          View all
        </Link>
      </div>

      <div className="space-y-3">
        {topAgents.map((agent, index) => {
          const avgDuration = agent.total_minutes > 0 && agent.total_calls > 0
            ? Math.round((agent.total_minutes * 60) / agent.total_calls)
            : 0;
          const avgDurationStr = avgDuration > 0
            ? `${Math.floor(avgDuration / 60)}:${(avgDuration % 60).toString().padStart(2, '0')}`
            : '-';

          return (
            <Link key={agent.id} href={`/agents/${agent.id}/builder`}>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors cursor-pointer">
                <span className="text-sm font-medium text-gray-500 w-5">
                  {index + 1}
                </span>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-violet-600/20 text-violet-400">
                    <Bot className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">
                      {agent.name}
                    </p>
                    {agent.status === "paused" && (
                      <Badge variant="outline" className="text-xs border-yellow-600 text-yellow-400">
                        Paused
                      </Badge>
                    )}
                    {agent.status === "draft" && (
                      <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                        Draft
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {agent.total_calls} calls · {avgDurationStr} avg
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-white">
                    {agent.success_rate.toFixed(1)}%
                  </p>
                  <div className="flex items-center justify-end gap-1">
                    {agent.success_rate >= 90 ? (
                      <TrendingUp className="w-3 h-3 text-green-400" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-400" />
                    )}
                    <span className={`text-xs ${agent.success_rate >= 90 ? "text-green-400" : "text-red-400"}`}>
                      {agent.success_rate >= 90 ? "Good" : "Improve"}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
