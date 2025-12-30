"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { AgentCard } from "@/components/agents/AgentCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Grid3X3, List, SlidersHorizontal, Bot } from "lucide-react";
import Link from "next/link";
import { useAgents } from "@/hooks";

function AgentsSkeleton({ view }: { view: "grid" | "list" }) {
  if (view === "grid") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg bg-gray-800" />
                <div>
                  <Skeleton className="h-5 w-32 bg-gray-800 mb-2" />
                  <Skeleton className="h-4 w-16 bg-gray-800" />
                </div>
              </div>
            </div>
            <Skeleton className="h-12 w-full bg-gray-800 mb-4" />
            <div className="grid grid-cols-3 gap-4">
              <Skeleton className="h-10 bg-gray-800" />
              <Skeleton className="h-10 bg-gray-800" />
              <Skeleton className="h-10 bg-gray-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-lg bg-gray-800" />
            <Skeleton className="h-5 w-40 bg-gray-800" />
            <Skeleton className="h-4 w-16 bg-gray-800 ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AgentsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { agents, loading, error, refetch } = useAgents();

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch = agent.name.toLowerCase().includes(search.toLowerCase()) ||
      (agent.description?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesStatus = statusFilter === "all" || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: agents.length,
    active: agents.filter(a => a.status === "active").length,
    paused: agents.filter(a => a.status === "paused").length,
    draft: agents.filter(a => a.status === "draft").length,
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Agents" />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search agents..."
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>

            {/* More Filters */}
            <Button variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>

          <div className="flex gap-3">
            {/* View Toggle */}
            <Tabs value={view} onValueChange={(v) => setView(v as "grid" | "list")}>
              <TabsList className="bg-gray-800 border-gray-700">
                <TabsTrigger value="grid" className="data-[state=active]:bg-gray-700">
                  <Grid3X3 className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="list" className="data-[state=active]:bg-gray-700">
                  <List className="w-4 h-4" />
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Create Button */}
            <Link href="/agents/new">
              <Button className="bg-violet-600 hover:bg-violet-700">
                <Plus className="w-4 h-4 mr-2" />
                New Agent
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex gap-6 text-sm">
          <div className="text-gray-400">
            <span className="text-white font-medium">{statusCounts.all}</span> total agents
          </div>
          <div className="text-gray-400">
            <span className="text-green-400 font-medium">{statusCounts.active}</span> active
          </div>
          <div className="text-gray-400">
            <span className="text-yellow-400 font-medium">{statusCounts.paused}</span> paused
          </div>
          <div className="text-gray-400">
            <span className="text-gray-500 font-medium">{statusCounts.draft}</span> draft
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
            <p className="text-red-400">Failed to load agents: {error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="mt-2 border-red-800 text-red-400 hover:text-red-300"
            >
              Try again
            </Button>
          </div>
        )}

        {/* Loading State */}
        {loading && <AgentsSkeleton view={view} />}

        {/* Agents Grid/List */}
        {!loading && !error && filteredAgents.length > 0 && (
          <div className={view === "grid"
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            : "flex flex-col gap-3"
          }>
            {filteredAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={{
                  id: agent.id,
                  name: agent.name,
                  description: agent.description || "",
                  language: agent.language,
                  voice: agent.voice_id,
                  model: agent.llm_model,
                  status: agent.status,
                  totalCalls: agent.total_calls,
                  avgDuration: agent.total_minutes > 0 && agent.total_calls > 0
                    ? `${Math.floor((agent.total_minutes * 60) / agent.total_calls / 60)}:${Math.floor((agent.total_minutes * 60) / agent.total_calls % 60).toString().padStart(2, '0')}`
                    : "-",
                  successRate: agent.success_rate,
                  lastActive: agent.updated_at
                    ? new Date(agent.updated_at).toLocaleDateString()
                    : "Never",
                }}
                view={view}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAgents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
              {search ? (
                <Search className="w-8 h-8 text-gray-600" />
              ) : (
                <Bot className="w-8 h-8 text-gray-600" />
              )}
            </div>
            <h3 className="text-lg font-medium text-white mb-2">
              {search ? "No agents found" : "No agents yet"}
            </h3>
            <p className="text-gray-500 max-w-md">
              {search
                ? "No agents match your search criteria. Try adjusting your filters or create a new agent."
                : "Create your first AI voice agent to get started."}
            </p>
            <Link href="/agents/new" className="mt-4">
              <Button className="bg-violet-600 hover:bg-violet-700">
                <Plus className="w-4 h-4 mr-2" />
                Create Agent
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
