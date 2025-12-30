"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  description: string;
}

export function MetricCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  description,
}: MetricCardProps) {
  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          <div className="flex items-center gap-2 mt-2">
            <span
              className={cn(
                "text-sm font-medium",
                changeType === "positive" && "text-green-400",
                changeType === "negative" && "text-red-400",
                changeType === "neutral" && "text-gray-400"
              )}
            >
              {change}
            </span>
            <span className="text-xs text-gray-500">{description}</span>
          </div>
        </div>
        <div className="w-12 h-12 bg-violet-600/20 rounded-lg flex items-center justify-center">
          <Icon className="w-6 h-6 text-violet-400" />
        </div>
      </div>
    </Card>
  );
}
