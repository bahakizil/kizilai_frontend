"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Phone, MessageSquare, AlertCircle, Globe } from "lucide-react";
import Link from "next/link";
import { useCalls } from "@/hooks";

const statusColors: Record<string, string> = {
  completed: "bg-green-500/20 text-green-400",
  active: "bg-blue-500/20 text-blue-400",
  failed: "bg-red-500/20 text-red-400",
  transferred: "bg-yellow-500/20 text-yellow-400",
};

const channelIcons: Record<string, typeof Phone> = {
  phone: Phone,
  web: Globe,
  api: MessageSquare,
};

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
}

function formatDuration(seconds: number | null | undefined): string | null {
  if (!seconds) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function RecentActivitySkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50">
          <Skeleton className="w-8 h-8 rounded-lg bg-gray-800" />
          <div className="flex-1">
            <Skeleton className="h-4 w-40 bg-gray-800 mb-2" />
            <Skeleton className="h-3 w-24 bg-gray-800" />
          </div>
          <Skeleton className="h-3 w-16 bg-gray-800" />
        </div>
      ))}
    </div>
  );
}

export function RecentActivity() {
  const { calls, loading, error } = useCalls({ limit: 5 });

  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
        <Link href="/conversations" className="text-sm text-violet-400 hover:text-violet-300">
          View all
        </Link>
      </div>

      {loading && <RecentActivitySkeleton />}

      {error && (
        <div className="text-center py-8">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {!loading && !error && calls.length === 0 && (
        <div className="text-center py-8">
          <Phone className="w-8 h-8 text-gray-600 mx-auto mb-2" />
          <p className="text-sm text-gray-500">No recent calls</p>
        </div>
      )}

      {!loading && !error && calls.length > 0 && (
        <div className="space-y-4">
          {calls.map((call) => {
            const Icon = channelIcons[call.channel] || Phone;
            const statusColor = statusColors[call.status] || statusColors.completed;
            const duration = formatDuration(call.duration_seconds);

            return (
              <Link
                key={call.id}
                href={`/conversations/${call.id}`}
                className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors block"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${statusColor}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">
                    {call.status === "completed" ? "Call completed" :
                     call.status === "failed" ? "Call failed" :
                     call.status === "transferred" ? "Call transferred" :
                     "Call in progress"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {call.channel === "phone" ? "Phone call" :
                     call.channel === "web" ? "Web widget" : "API call"}
                    {call.caller_id && ` - ${call.caller_id}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{formatTimeAgo(call.started_at)}</p>
                  {duration && (
                    <Badge variant="outline" className="mt-1 text-xs border-gray-700 text-gray-400">
                      {duration}
                    </Badge>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Card>
  );
}
