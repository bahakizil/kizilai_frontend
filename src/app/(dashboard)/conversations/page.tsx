"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Download,
  MoreVertical,
  Play,
  Eye,
  Phone,
  MessageSquare,
  Globe,
  Clock,
  TrendingUp,
  TrendingDown,
  Bot,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useCalls, useCallStats } from "@/hooks";

const channelIcons = {
  phone: Phone,
  web: Globe,
  api: MessageSquare,
};

const statusConfig: Record<string, { label: string; className: string }> = {
  completed: { label: "Completed", className: "bg-green-500/20 text-green-400 border-green-500/30" },
  transferred: { label: "Transferred", className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  failed: { label: "Failed", className: "bg-red-500/20 text-red-400 border-red-500/30" },
  active: { label: "Active", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  voicemail: { label: "Voicemail", className: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
};

const sentimentConfig: Record<string, { icon: typeof TrendingUp | null; className: string }> = {
  positive: { icon: TrendingUp, className: "text-green-400" },
  neutral: { icon: null, className: "text-gray-400" },
  negative: { icon: TrendingDown, className: "text-red-400" },
};

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="bg-gray-900 border-gray-800 p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 bg-gray-800" />
              <Skeleton className="h-8 w-20 bg-gray-800" />
            </div>
            <Skeleton className="w-10 h-10 rounded-lg bg-gray-800" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <TableBody>
      {[1, 2, 3, 4, 5].map((i) => (
        <TableRow key={i} className="border-gray-800">
          <TableCell><Skeleton className="h-4 w-32 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-16 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-28 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-20 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-12 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-8 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-16 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-20 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-12 bg-gray-800" /></TableCell>
          <TableCell><Skeleton className="h-4 w-8 bg-gray-800" /></TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
}

export default function ConversationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { calls, loading: callsLoading, error: callsError } = useCalls({
    status: statusFilter !== "all" ? statusFilter : undefined,
    channel: channelFilter !== "all" ? channelFilter : undefined,
    limit: 50,
  });
  const { stats, loading: statsLoading, error: statsError } = useCallStats();

  const filteredCalls = calls.filter((call) => {
    const matchesSearch =
      (call.caller_id?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (call.caller_name?.toLowerCase().includes(search.toLowerCase()) ?? false);
    return search ? matchesSearch : true;
  });

  // Pagination
  const totalPages = Math.ceil(filteredCalls.length / itemsPerPage);
  const paginatedCalls = filteredCalls.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return date.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  };

  const formatDuration = (seconds: number | null | undefined) => {
    if (!seconds) return "-";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatCost = (cents: number) => {
    return `$${(cents / 100).toFixed(3)}`;
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Conversations" />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Stats */}
        {statsLoading ? (
          <StatsSkeleton />
        ) : statsError ? (
          <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
            <p className="text-red-400">Failed to load stats: {statsError}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Calls</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.total_calls.toLocaleString() ?? 0}
                  </p>
                </div>
                <div className="w-10 h-10 bg-violet-600/20 rounded-lg flex items-center justify-center">
                  <Phone className="w-5 h-5 text-violet-400" />
                </div>
              </div>
            </Card>
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Minutes</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.total_minutes.toFixed(0) ?? 0}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-400" />
                </div>
              </div>
            </Card>
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Success Rate</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.success_rate.toFixed(1) ?? 0}%
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                </div>
              </div>
            </Card>
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Cost</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    ${((stats?.total_cost_cents ?? 0) / 100).toFixed(2)}
                  </p>
                </div>
                <div className="w-10 h-10 bg-orange-600/20 rounded-lg flex items-center justify-center">
                  <span className="text-orange-400 font-bold">$</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Filters */}
        <Card className="bg-gray-900 border-gray-800 p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-1 gap-3 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search by caller..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                />
              </div>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-800">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="transferred">Transferred</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              {/* Channel Filter */}
              <Select value={channelFilter} onValueChange={setChannelFilter}>
                <SelectTrigger className="w-[140px] bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Channel" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-800">
                  <SelectItem value="all">All Channels</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="web">Web</SelectItem>
                  <SelectItem value="api">API</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </Card>

        {/* Table */}
        <Card className="bg-gray-900 border-gray-800">
          {callsError && (
            <div className="p-4 text-center">
              <p className="text-red-400">{callsError}</p>
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow className="border-gray-800 hover:bg-transparent">
                <TableHead className="text-gray-400">Channel</TableHead>
                <TableHead className="text-gray-400">Caller</TableHead>
                <TableHead className="text-gray-400">Status</TableHead>
                <TableHead className="text-gray-400">Duration</TableHead>
                <TableHead className="text-gray-400">Messages</TableHead>
                <TableHead className="text-gray-400">Sentiment</TableHead>
                <TableHead className="text-gray-400">Date</TableHead>
                <TableHead className="text-gray-400">Cost</TableHead>
                <TableHead className="text-gray-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            {callsLoading ? (
              <TableSkeleton />
            ) : (
              <TableBody>
                {paginatedCalls.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <Phone className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-gray-500">No conversations found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCalls.map((call) => {
                    const ChannelIcon = channelIcons[call.channel as keyof typeof channelIcons] || Phone;
                    const status = statusConfig[call.status] || statusConfig.completed;
                    const sentiment = sentimentConfig[call.sentiment || "neutral"] || sentimentConfig.neutral;
                    const SentimentIcon = sentiment.icon;

                    return (
                      <TableRow key={call.id} className="border-gray-800 hover:bg-gray-800/50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ChannelIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-300 capitalize">{call.channel}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-300">
                          {call.caller_name || call.caller_id || "Anonymous"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={status.className}>
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-300">
                          {formatDuration(call.duration_seconds)}
                        </TableCell>
                        <TableCell className="text-gray-300">{call.message_count}</TableCell>
                        <TableCell>
                          <div className={cn("flex items-center gap-1", sentiment.className)}>
                            {SentimentIcon && <SentimentIcon className="w-4 h-4" />}
                            <span className="capitalize">{call.sentiment || "neutral"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-400">
                          {formatDate(call.started_at)}
                        </TableCell>
                        <TableCell className="text-gray-300">
                          {formatCost(call.cost_cents)}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-gray-900 border-gray-800">
                              <Link href={`/conversations/${call.id}`}>
                                <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white cursor-pointer">
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Transcript
                                </DropdownMenuItem>
                              </Link>
                              <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white">
                                <Play className="w-4 h-4 mr-2" />
                                Play Audio
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white">
                                <Download className="w-4 h-4 mr-2" />
                                Export
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            )}
          </Table>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <p className="text-sm text-gray-500">
              Showing {paginatedCalls.length} of {filteredCalls.length} conversations
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="border-gray-700 text-gray-400 hover:text-white disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-gray-400">
                Page {currentPage} of {Math.max(totalPages, 1)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="border-gray-700 text-gray-400 hover:text-white disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
