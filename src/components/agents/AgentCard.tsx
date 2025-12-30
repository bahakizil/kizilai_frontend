"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bot,
  MoreVertical,
  Play,
  Pause,
  Settings,
  Copy,
  Trash2,
  Phone,
  Clock,
  TrendingUp,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Agent {
  id: string;
  name: string;
  description: string;
  language: string;
  voice: string;
  model: string;
  status: "active" | "paused" | "draft" | "archived";
  totalCalls: number;
  avgDuration: string;
  successRate: number;
  lastActive: string;
}

interface AgentCardProps {
  agent: Agent;
  view: "grid" | "list";
}

const statusConfig = {
  active: {
    label: "Active",
    className: "bg-green-500/20 text-green-400 border-green-500/30",
  },
  paused: {
    label: "Paused",
    className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  },
  draft: {
    label: "Draft",
    className: "bg-gray-500/20 text-gray-400 border-gray-500/30",
  },
  archived: {
    label: "Archived",
    className: "bg-red-500/20 text-red-400 border-red-500/30",
  },
};

const languageFlags: Record<string, string> = {
  tr: "🇹🇷",
  en: "🇺🇸",
  de: "🇩🇪",
  fr: "🇫🇷",
};

export function AgentCard({ agent, view }: AgentCardProps) {
  const status = statusConfig[agent.status];

  if (view === "list") {
    return (
      <Card className="bg-gray-900 border-gray-800 p-4 hover:border-gray-700 transition-colors">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-violet-600/20 text-violet-400">
              <Bot className="w-6 h-6" />
            </AvatarFallback>
          </Avatar>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link href={`/agents/${agent.id}`} className="hover:underline">
                <h3 className="font-semibold text-white truncate">{agent.name}</h3>
              </Link>
              <Badge variant="outline" className={status.className}>
                {status.label}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 truncate">{agent.description}</p>
          </div>

          {/* Stats */}
          <div className="hidden lg:flex items-center gap-6">
            <div className="text-center">
              <p className="text-sm font-medium text-white">{agent.totalCalls.toLocaleString()}</p>
              <p className="text-xs text-gray-500">Calls</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-white">{agent.avgDuration}</p>
              <p className="text-xs text-gray-500">Avg Duration</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-white">{agent.successRate}%</p>
              <p className="text-xs text-gray-500">Success</p>
            </div>
          </div>

          {/* Language & Model */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-lg">{languageFlags[agent.language] || "🌐"}</span>
            <Badge variant="outline" className="border-gray-700 text-gray-400">
              {agent.model}
            </Badge>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link href={`/agents/${agent.id}/test`}>
              <Button size="sm" variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
                <MessageSquare className="w-4 h-4" />
              </Button>
            </Link>
            <AgentMenu agent={agent} />
          </div>
        </div>
      </Card>
    );
  }

  // Grid View
  return (
    <Card className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-colors group">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-violet-600/20 text-violet-400">
                <Bot className="w-5 h-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <Link href={`/agents/${agent.id}`} className="hover:underline">
                  <h3 className="font-semibold text-white">{agent.name}</h3>
                </Link>
                <span className="text-lg">{languageFlags[agent.language] || "🌐"}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="outline" className={cn("text-xs", status.className)}>
                  {status.label}
                </Badge>
                <span className="text-xs text-gray-500">{agent.voice}</span>
              </div>
            </div>
          </div>
          <AgentMenu agent={agent} />
        </div>
      </div>

      {/* Description */}
      <div className="p-4">
        <p className="text-sm text-gray-400 line-clamp-2">{agent.description}</p>
      </div>

      {/* Stats */}
      <div className="px-4 pb-4 grid grid-cols-3 gap-2">
        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
          <div className="flex items-center justify-center gap-1 text-gray-400">
            <Phone className="w-3 h-3" />
          </div>
          <p className="text-sm font-medium text-white mt-1">{agent.totalCalls.toLocaleString()}</p>
          <p className="text-xs text-gray-500">Calls</p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
          <div className="flex items-center justify-center gap-1 text-gray-400">
            <Clock className="w-3 h-3" />
          </div>
          <p className="text-sm font-medium text-white mt-1">{agent.avgDuration}</p>
          <p className="text-xs text-gray-500">Avg</p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
          <div className="flex items-center justify-center gap-1 text-gray-400">
            <TrendingUp className="w-3 h-3" />
          </div>
          <p className="text-sm font-medium text-white mt-1">{agent.successRate}%</p>
          <p className="text-xs text-gray-500">Success</p>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-gray-700 text-gray-400 text-xs">
            {agent.model}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Link href={`/agents/${agent.id}/test`}>
            <Button size="sm" variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
              <MessageSquare className="w-4 h-4 mr-1" />
              Test
            </Button>
          </Link>
          <Link href={`/agents/${agent.id}/builder`}>
            <Button size="sm" className="bg-violet-600 hover:bg-violet-700">
              <Settings className="w-4 h-4 mr-1" />
              Edit
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

function AgentMenu({ agent }: { agent: Agent }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-gray-900 border-gray-800">
        <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white">
          {agent.status === "active" ? (
            <>
              <Pause className="w-4 h-4 mr-2" />
              Pause Agent
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Activate Agent
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white">
          <Copy className="w-4 h-4 mr-2" />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white">
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-gray-800" />
        <DropdownMenuItem className="text-red-400 focus:bg-gray-800 focus:text-red-400">
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Agent
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
