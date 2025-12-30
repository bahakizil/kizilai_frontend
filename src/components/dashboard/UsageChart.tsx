"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUsageStats } from "@/hooks";
import { BarChart3 } from "lucide-react";

function UsageChartSkeleton() {
  return (
    <div className="h-64 flex items-end justify-between gap-2">
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <Skeleton
            className="w-full max-w-[40px] bg-gray-800 rounded-t-md"
            style={{ height: `${Math.random() * 60 + 40}%` }}
          />
          <Skeleton className="h-3 w-8 bg-gray-800" />
        </div>
      ))}
    </div>
  );
}

export function UsageChart() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  const { stats, loading, error } = useUsageStats(period);

  const chartData = useMemo(() => {
    if (!stats?.daily) return [];

    // For week view, show last 7 days with day names
    if (period === 'week') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return stats.daily.slice(-7).map(d => ({
        label: days[new Date(d.date).getDay()],
        calls: d.calls,
        minutes: d.minutes,
      }));
    }

    // For month view, show last 30 days grouped by week or just the last 7 entries
    if (period === 'month') {
      const last30 = stats.daily.slice(-30);
      // Group into 4 weeks
      const weeks: { label: string; calls: number; minutes: number }[] = [];
      for (let i = 0; i < 4; i++) {
        const weekData = last30.slice(i * 7, (i + 1) * 7);
        weeks.push({
          label: `W${i + 1}`,
          calls: weekData.reduce((sum, d) => sum + d.calls, 0),
          minutes: weekData.reduce((sum, d) => sum + d.minutes, 0),
        });
      }
      return weeks;
    }

    // For year view, group by month
    const months: { [key: string]: { calls: number; minutes: number } } = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    stats.daily.forEach(d => {
      const date = new Date(d.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!months[key]) {
        months[key] = { calls: 0, minutes: 0 };
      }
      months[key].calls += d.calls;
      months[key].minutes += d.minutes;
    });

    return Object.entries(months).slice(-12).map(([key, data]) => ({
      label: monthNames[parseInt(key.split('-')[1])],
      calls: data.calls,
      minutes: data.minutes,
    }));
  }, [stats, period]);

  const maxMinutes = useMemo(() => {
    if (!chartData.length) return 1;
    return Math.max(...chartData.map(d => d.minutes), 1);
  }, [chartData]);

  const maxCalls = useMemo(() => {
    if (!chartData.length) return 1;
    return Math.max(...chartData.map(d => d.calls), 1);
  }, [chartData]);

  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Usage Overview</h3>
          <p className="text-sm text-gray-500 mt-1">Call volume and minutes used</p>
        </div>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as 'week' | 'month' | 'year')}>
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="week" className="data-[state=active]:bg-violet-600">
              Week
            </TabsTrigger>
            <TabsTrigger value="month" className="data-[state=active]:bg-violet-600">
              Month
            </TabsTrigger>
            <TabsTrigger value="year" className="data-[state=active]:bg-violet-600">
              Year
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {loading && <UsageChartSkeleton />}

      {error && (
        <div className="h-64 flex items-center justify-center">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {!loading && !error && chartData.length === 0 && (
        <div className="h-64 flex flex-col items-center justify-center">
          <BarChart3 className="w-8 h-8 text-gray-600 mb-2" />
          <p className="text-sm text-gray-500">No usage data available</p>
        </div>
      )}

      {!loading && !error && chartData.length > 0 && (
        <>
          {/* Bar Chart */}
          <div className="h-64 flex items-end justify-between gap-2">
            {chartData.map((data, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center gap-1 flex-1 justify-end">
                  {/* Minutes bar */}
                  <div
                    className="w-full max-w-[40px] bg-violet-600/30 rounded-t-md relative group cursor-pointer"
                    style={{ height: `${Math.max((data.minutes / maxMinutes) * 100, 2)}%` }}
                  >
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-violet-600 rounded-t-md transition-all"
                      style={{ height: `${Math.max((data.calls / maxCalls) * 100, 5)}%` }}
                    />
                    {/* Tooltip */}
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-gray-800 rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                      <p className="text-xs text-white font-medium">{data.calls} calls</p>
                      <p className="text-xs text-gray-400">{data.minutes.toFixed(1)} minutes</p>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-gray-500">{data.label}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-gray-800">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-violet-600 rounded" />
              <span className="text-xs text-gray-400">Calls</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-violet-600/30 rounded" />
              <span className="text-xs text-gray-400">Minutes</span>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
