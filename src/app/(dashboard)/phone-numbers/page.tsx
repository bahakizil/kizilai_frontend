"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Phone,
  Plus,
  Search,
  MoreVertical,
  Settings,
  Trash2,
  Bot,
  Activity,
  PhoneIncoming,
  PhoneOutgoing,
} from "lucide-react";
import Link from "next/link";
import { usePhoneNumbers, usePhoneNumberStats, useAgents } from "@/hooks";

const countryFlags: Record<string, string> = {
  TR: "🇹🇷",
  US: "🇺🇸",
  GB: "🇬🇧",
  DE: "🇩🇪",
};

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="bg-gray-900 border-gray-800 p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 bg-gray-800" />
              <Skeleton className="h-8 w-16 bg-gray-800" />
            </div>
            <Skeleton className="w-10 h-10 rounded-lg bg-gray-800" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function NumbersSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="bg-gray-900 border-gray-800 p-4">
          <Skeleton className="h-6 w-40 bg-gray-800 mb-4" />
          <Skeleton className="h-4 w-full bg-gray-800 mb-2" />
          <Skeleton className="h-4 w-3/4 bg-gray-800" />
        </Card>
      ))}
    </div>
  );
}

export default function PhoneNumbersPage() {
  const [search, setSearch] = useState("");
  const [showBuyDialog, setShowBuyDialog] = useState(false);
  const [buyCountry, setBuyCountry] = useState("TR");

  const { phoneNumbers, loading: numbersLoading, error: numbersError } = usePhoneNumbers();
  const { stats, loading: statsLoading, error: statsError } = usePhoneNumberStats();
  const { agents } = useAgents();

  const filteredNumbers = phoneNumbers.filter((num) =>
    num.phone_number.includes(search)
  );

  // Create a map of agent IDs to agent names
  const agentMap = new Map(agents.map(a => [a.id, a.name]));

  return (
    <div className="flex flex-col h-full">
      <Header title="Phone Numbers" />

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
                  <p className="text-sm text-gray-400">Total Numbers</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.total_numbers ?? 0}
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
                  <p className="text-sm text-gray-400">Active Numbers</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.active_numbers ?? 0}
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-green-400" />
                </div>
              </div>
            </Card>
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Inbound This Month</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.inbound_calls_this_month ?? 0}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                  <PhoneIncoming className="w-5 h-5 text-blue-400" />
                </div>
              </div>
            </Card>
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Outbound This Month</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {stats?.outbound_calls_this_month ?? 0}
                  </p>
                </div>
                <div className="w-10 h-10 bg-orange-600/20 rounded-lg flex items-center justify-center">
                  <PhoneOutgoing className="w-5 h-5 text-orange-400" />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex items-center justify-between">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search numbers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
            />
          </div>

          <Dialog open={showBuyDialog} onOpenChange={setShowBuyDialog}>
            <DialogTrigger asChild>
              <Button className="bg-violet-600 hover:bg-violet-700">
                <Plus className="w-4 h-4 mr-2" />
                Buy Number
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800">
              <DialogHeader>
                <DialogTitle className="text-white">Buy Phone Number</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-300">Country</label>
                  <Select value={buyCountry} onValueChange={setBuyCountry}>
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-800">
                      <SelectItem value="TR">🇹🇷 Turkey</SelectItem>
                      <SelectItem value="US">🇺🇸 United States</SelectItem>
                      <SelectItem value="GB">🇬🇧 United Kingdom</SelectItem>
                      <SelectItem value="DE">🇩🇪 Germany</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Card className="bg-gray-800/50 border-gray-700 p-4">
                  <h4 className="text-sm font-medium text-white mb-3">Coming Soon</h4>
                  <p className="text-sm text-gray-400">
                    Phone number purchasing will be available once Twilio integration is complete.
                  </p>
                </Card>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Numbers Grid */}
        {numbersLoading ? (
          <NumbersSkeleton />
        ) : numbersError ? (
          <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
            <p className="text-red-400">Failed to load phone numbers: {numbersError}</p>
          </div>
        ) : filteredNumbers.length === 0 ? (
          <Card className="bg-gray-900 border-gray-800 p-8 text-center">
            <Phone className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No phone numbers</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              You haven't purchased any phone numbers yet. Buy a number to start receiving inbound calls.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNumbers.map((phoneNumber) => (
              <Card key={phoneNumber.id} className="bg-gray-900 border-gray-800 overflow-hidden">
                <div className="p-4 border-b border-gray-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{countryFlags[phoneNumber.country] || "🌐"}</span>
                      <div>
                        <p className="text-white font-mono font-medium">{phoneNumber.phone_number}</p>
                        <Badge
                          variant="outline"
                          className={
                            phoneNumber.is_active
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-gray-500/20 text-gray-400 border-gray-500/30"
                          }
                        >
                          {phoneNumber.is_active ? "active" : "inactive"}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-gray-900 border-gray-800">
                        <DropdownMenuItem className="text-gray-300 focus:bg-gray-800 focus:text-white">
                          <Settings className="w-4 h-4 mr-2" />
                          Configure
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-400 focus:bg-gray-800 focus:text-red-400">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Release Number
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="p-4">
                  {/* Assigned Agent */}
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">Assigned Agent</p>
                    {phoneNumber.agent_id ? (
                      <Link
                        href={`/agents/${phoneNumber.agent_id}`}
                        className="flex items-center gap-2 text-white hover:text-violet-400"
                      >
                        <div className="w-6 h-6 bg-violet-600/20 rounded flex items-center justify-center">
                          <Bot className="w-3 h-3 text-violet-400" />
                        </div>
                        <span className="text-sm font-medium">
                          {agentMap.get(phoneNumber.agent_id) || "Unknown Agent"}
                        </span>
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-700 text-gray-400 hover:text-white"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Assign Agent
                      </Button>
                    )}
                  </div>

                  {/* Cost Info */}
                  <div className="bg-gray-800/50 rounded p-2 text-center">
                    <p className="text-sm font-medium text-white">
                      ${(phoneNumber.monthly_cost_cents / 100).toFixed(2)}/mo
                    </p>
                    <p className="text-xs text-gray-500">Monthly cost</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
