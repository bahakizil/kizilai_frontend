"use client";

import { Header } from "@/components/layout/Header";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { UsageChart } from "@/components/dashboard/UsageChart";
import { TopAgents } from "@/components/dashboard/TopAgents";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { useCallStats } from "@/hooks";
import {
  Phone,
  Clock,
  TrendingUp,
  DollarSign,
} from "lucide-react";

function MetricsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="bg-gray-900 border-gray-800 p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 bg-gray-800" />
              <Skeleton className="h-8 w-20 bg-gray-800" />
              <Skeleton className="h-3 w-32 bg-gray-800" />
            </div>
            <Skeleton className="h-12 w-12 rounded-lg bg-gray-800" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function DashboardMetrics() {
  const { stats, loading, error } = useCallStats();

  if (loading) {
    return <MetricsSkeleton />;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
        <p className="text-red-400">Failed to load metrics: {error}</p>
      </div>
    );
  }

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatMinutes = (minutes: number) => {
    if (minutes >= 1000) {
      return `${(minutes / 1000).toFixed(1)}K`;
    }
    return minutes.toFixed(0);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        title="Total Calls"
        value={stats?.total_calls.toLocaleString() || "0"}
        change="+12.5%"
        changeType="positive"
        icon={Phone}
        description="vs last month"
      />
      <MetricCard
        title="Total Minutes"
        value={formatMinutes(stats?.total_minutes || 0)}
        change="+8.2%"
        changeType="positive"
        icon={Clock}
        description="vs last month"
      />
      <MetricCard
        title="Success Rate"
        value={`${(stats?.success_rate || 0).toFixed(1)}%`}
        change="+2.1%"
        changeType="positive"
        icon={TrendingUp}
        description="vs last month"
      />
      <MetricCard
        title="Total Cost"
        value={formatCurrency(stats?.total_cost_cents || 0)}
        change="-5.3%"
        changeType="negative"
        icon={DollarSign}
        description="vs last month"
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Dashboard" />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Metrics Grid */}
        <DashboardMetrics />

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <UsageChart />
          </div>
          <div>
            <QuickActions />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopAgents />
          <RecentActivity />
        </div>
      </div>
    </div>
  );
}
