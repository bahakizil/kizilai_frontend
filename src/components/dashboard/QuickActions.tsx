"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Plus,
  Phone,
  Upload,
  Settings,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Create New Agent",
    description: "Build a custom voice AI agent",
    icon: Plus,
    href: "/agents/new",
    color: "bg-violet-600 hover:bg-violet-700",
  },
  {
    title: "Buy Phone Number",
    description: "Get a new Twilio number",
    icon: Phone,
    href: "/phone-numbers/buy",
    color: "bg-blue-600 hover:bg-blue-700",
  },
  {
    title: "Upload Knowledge",
    description: "Add documents to your agents",
    icon: Upload,
    href: "/agents",
    color: "bg-green-600 hover:bg-green-700",
  },
  {
    title: "Configure Webhooks",
    description: "Set up event notifications",
    icon: Settings,
    href: "/settings/webhooks",
    color: "bg-orange-600 hover:bg-orange-700",
  },
];

export function QuickActions() {
  return (
    <Card className="bg-gray-900 border-gray-800 p-6 h-full">
      <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>

      <div className="space-y-3">
        {actions.map((action) => (
          <Link key={action.title} href={action.href}>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors group cursor-pointer">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{action.title}</p>
                <p className="text-xs text-gray-500">{action.description}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}
