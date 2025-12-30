"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  Building2,
  Users,
  Key,
  Webhook,
  CreditCard,
  Upload,
  Globe,
  Bell,
  Moon,
  Save,
} from "lucide-react";
import Link from "next/link";

const settingsNavigation = [
  { id: "general", label: "General", icon: Settings, href: "/settings" },
  { id: "team", label: "Team", icon: Users, href: "/settings/team" },
  { id: "api-keys", label: "API Keys", icon: Key, href: "/settings/api-keys" },
  { id: "webhooks", label: "Webhooks", icon: Webhook, href: "/settings/webhooks" },
  { id: "billing", label: "Billing", icon: CreditCard, href: "/settings/billing" },
];

export default function SettingsPage() {
  const [workspace, setWorkspace] = useState({
    name: "My Workspace",
    slug: "my-workspace",
    timezone: "Europe/Istanbul",
    language: "tr",
    logo: null as string | null,
  });

  const [notifications, setNotifications] = useState({
    email: true,
    slack: false,
    callAlerts: true,
    weeklyReport: true,
  });

  const [appearance, setAppearance] = useState({
    theme: "dark",
    compactMode: false,
  });

  return (
    <div className="flex flex-col h-full">
      <Header title="Settings" />

      <div className="flex-1 overflow-auto">
        <div className="flex">
          {/* Settings Navigation */}
          <div className="w-64 border-r border-gray-800 p-4">
            <nav className="space-y-1">
              {settingsNavigation.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    item.id === "general"
                      ? "bg-violet-600/20 text-violet-400"
                      : "text-gray-400 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Settings Content */}
          <div className="flex-1 p-6 space-y-6">
            {/* Workspace Settings */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-6">
                <Building2 className="w-5 h-5 text-violet-400" />
                <h3 className="text-lg font-semibold text-white">Workspace Settings</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Logo */}
                <div className="md:col-span-2">
                  <Label className="text-gray-300 mb-3 block">Workspace Logo</Label>
                  <div className="flex items-center gap-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={workspace.logo || ""} />
                      <AvatarFallback className="bg-violet-600/20 text-violet-400 text-xl">
                        {workspace.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <Button variant="outline" className="border-gray-700 text-gray-300 hover:text-white">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Logo
                      </Button>
                      <p className="text-xs text-gray-500 mt-2">PNG, JPG up to 2MB</p>
                    </div>
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="workspace-name" className="text-gray-300">
                    Workspace Name
                  </Label>
                  <Input
                    id="workspace-name"
                    value={workspace.name}
                    onChange={(e) => setWorkspace({ ...workspace, name: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>

                {/* Slug */}
                <div className="space-y-2">
                  <Label htmlFor="workspace-slug" className="text-gray-300">
                    Workspace URL
                  </Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-700 bg-gray-800 text-gray-500 text-sm">
                      voiceai.app/
                    </span>
                    <Input
                      id="workspace-slug"
                      value={workspace.slug}
                      onChange={(e) => setWorkspace({ ...workspace, slug: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white rounded-l-none"
                    />
                  </div>
                </div>

                {/* Timezone */}
                <div className="space-y-2">
                  <Label className="text-gray-300">Timezone</Label>
                  <Select
                    value={workspace.timezone}
                    onValueChange={(v) => setWorkspace({ ...workspace, timezone: v })}
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <Globe className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-800">
                      <SelectItem value="Europe/Istanbul">Europe/Istanbul (UTC+3)</SelectItem>
                      <SelectItem value="Europe/London">Europe/London (UTC+0)</SelectItem>
                      <SelectItem value="America/New_York">America/New_York (UTC-5)</SelectItem>
                      <SelectItem value="America/Los_Angeles">America/Los_Angeles (UTC-8)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Default Language */}
                <div className="space-y-2">
                  <Label className="text-gray-300">Default Language</Label>
                  <Select
                    value={workspace.language}
                    onValueChange={(v) => setWorkspace({ ...workspace, language: v })}
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-800">
                      <SelectItem value="tr">Turkish</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-6">
                <Bell className="w-5 h-5 text-violet-400" />
                <h3 className="text-lg font-semibold text-white">Notifications</h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Email Notifications</p>
                    <p className="text-sm text-gray-500">Receive email alerts for important events</p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, email: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Slack Integration</p>
                    <p className="text-sm text-gray-500">Get notifications in your Slack workspace</p>
                  </div>
                  <Switch
                    checked={notifications.slack}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, slack: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Call Alerts</p>
                    <p className="text-sm text-gray-500">Alert when calls fail or transfer to human</p>
                  </div>
                  <Switch
                    checked={notifications.callAlerts}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, callAlerts: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Weekly Report</p>
                    <p className="text-sm text-gray-500">Receive a weekly summary of your usage</p>
                  </div>
                  <Switch
                    checked={notifications.weeklyReport}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, weeklyReport: checked })
                    }
                  />
                </div>
              </div>
            </Card>

            {/* Appearance */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-6">
                <Moon className="w-5 h-5 text-violet-400" />
                <h3 className="text-lg font-semibold text-white">Appearance</h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Theme</p>
                    <p className="text-sm text-gray-500">Choose your preferred color scheme</p>
                  </div>
                  <Select
                    value={appearance.theme}
                    onValueChange={(v) => setAppearance({ ...appearance, theme: v })}
                  >
                    <SelectTrigger className="w-[140px] bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-800">
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="text-white font-medium">Compact Mode</p>
                    <p className="text-sm text-gray-500">Reduce spacing for more compact view</p>
                  </div>
                  <Switch
                    checked={appearance.compactMode}
                    onCheckedChange={(checked) =>
                      setAppearance({ ...appearance, compactMode: checked })
                    }
                  />
                </div>
              </div>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button className="bg-violet-600 hover:bg-violet-700">
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
