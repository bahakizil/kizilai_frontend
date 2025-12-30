"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  Users,
  Key,
  Webhook,
  CreditCard,
  Plus,
  Copy,
  MoreVertical,
  Trash2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { useApiKeys } from "@/hooks";

const settingsNavigation = [
  { id: "general", label: "General", icon: Settings, href: "/settings" },
  { id: "team", label: "Team", icon: Users, href: "/settings/team" },
  { id: "api-keys", label: "API Keys", icon: Key, href: "/settings/api-keys" },
  { id: "webhooks", label: "Webhooks", icon: Webhook, href: "/settings/webhooks" },
  { id: "billing", label: "Billing", icon: CreditCard, href: "/settings/billing" },
];

function ApiKeysSkeleton() {
  return (
    <div className="divide-y divide-gray-800">
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="w-10 h-10 rounded-lg bg-gray-800" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40 bg-gray-800" />
              <Skeleton className="h-3 w-32 bg-gray-800" />
            </div>
          </div>
          <Skeleton className="h-8 w-8 rounded bg-gray-800" />
        </div>
      ))}
    </div>
  );
}

export default function ApiKeysPage() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newKey, setNewKey] = useState({
    name: "",
    permissions: "all",
    expiresIn: "never",
  });
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const { apiKeys, loading, error, createKey, revokeKey } = useApiKeys();

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleCreateKey = async () => {
    if (!newKey.name) return;

    setIsCreating(true);
    try {
      const expiresInDays = newKey.expiresIn === "never" ? undefined : parseInt(newKey.expiresIn);
      const permissions = newKey.permissions === "all" ? ["*"] :
                         newKey.permissions === "read" ? ["agents:read", "calls:read"] :
                         ["agents:read", "agents:write", "calls:read"];

      const result = await createKey({
        name: newKey.name,
        permissions,
        expires_in_days: expiresInDays,
      });
      setCreatedKey(result.key);
    } catch (err) {
      console.error("Failed to create key:", err);
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleRevoke = async (id: string) => {
    if (confirm("Are you sure you want to revoke this API key? This action cannot be undone.")) {
      await revokeKey(id);
    }
  };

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
                    item.id === "api-keys"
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

          {/* Content */}
          <div className="flex-1 p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">API Keys</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Manage your API keys for programmatic access
                </p>
              </div>
              <Dialog open={showCreateDialog} onOpenChange={(open) => {
                setShowCreateDialog(open);
                if (!open) {
                  setCreatedKey(null);
                  setNewKey({ name: "", permissions: "all", expiresIn: "never" });
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-violet-600 hover:bg-violet-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Create API Key
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-gray-900 border-gray-800">
                  <DialogHeader>
                    <DialogTitle className="text-white">
                      {createdKey ? "API Key Created" : "Create API Key"}
                    </DialogTitle>
                  </DialogHeader>

                  {createdKey ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm text-yellow-400 font-medium">
                              Make sure to copy your API key now
                            </p>
                            <p className="text-xs text-yellow-400/70 mt-1">
                              You won't be able to see it again!
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300">Your API Key</Label>
                        <div className="flex gap-2">
                          <Input
                            value={createdKey}
                            readOnly
                            className="bg-gray-800 border-gray-700 text-white font-mono text-sm"
                          />
                          <Button
                            variant="outline"
                            className="border-gray-700 text-gray-300 hover:text-white"
                            onClick={() => copyToClipboard(createdKey)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <Button
                        className="w-full bg-violet-600 hover:bg-violet-700"
                        onClick={() => {
                          setShowCreateDialog(false);
                          setCreatedKey(null);
                          setNewKey({ name: "", permissions: "all", expiresIn: "never" });
                        }}
                      >
                        Done
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="key-name" className="text-gray-300">
                          Key Name
                        </Label>
                        <Input
                          id="key-name"
                          placeholder="e.g. Production API Key"
                          value={newKey.name}
                          onChange={(e) => setNewKey({ ...newKey, name: e.target.value })}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300">Permissions</Label>
                        <Select
                          value={newKey.permissions}
                          onValueChange={(v) => setNewKey({ ...newKey, permissions: v })}
                        >
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-900 border-gray-800">
                            <SelectItem value="all">All Permissions</SelectItem>
                            <SelectItem value="read">Read Only</SelectItem>
                            <SelectItem value="write">Read & Write</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300">Expiration</Label>
                        <Select
                          value={newKey.expiresIn}
                          onValueChange={(v) => setNewKey({ ...newKey, expiresIn: v })}
                        >
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-900 border-gray-800">
                            <SelectItem value="never">Never</SelectItem>
                            <SelectItem value="30">30 days</SelectItem>
                            <SelectItem value="90">90 days</SelectItem>
                            <SelectItem value="365">1 year</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        className="w-full bg-violet-600 hover:bg-violet-700"
                        onClick={handleCreateKey}
                        disabled={!newKey.name || isCreating}
                      >
                        {isCreating ? "Creating..." : "Create Key"}
                      </Button>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>

            {/* API Keys List */}
            <Card className="bg-gray-900 border-gray-800">
              {loading ? (
                <ApiKeysSkeleton />
              ) : error ? (
                <div className="p-4 text-center">
                  <p className="text-red-400">{error}</p>
                </div>
              ) : apiKeys.length === 0 ? (
                <div className="p-8 text-center">
                  <Key className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No API Keys</h3>
                  <p className="text-sm text-gray-500 max-w-md mx-auto">
                    Create an API key to access the VoiceAI API programmatically.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-800">
                  {apiKeys.map((key) => {
                    const isExpiringSoon = key.expires_at &&
                      new Date(key.expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

                    return (
                      <div key={key.id} className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-violet-600/20 rounded-lg flex items-center justify-center">
                            <Key className="w-5 h-5 text-violet-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-white font-medium">{key.name}</p>
                              {isExpiringSoon && (
                                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                                  Expiring soon
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-1">
                              <code className="text-sm text-gray-500 font-mono">
                                {key.key_prefix}••••••••••••
                              </code>
                              <span className="text-xs text-gray-600">•</span>
                              <span className="text-xs text-gray-500">
                                Created {formatDate(key.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Last used</p>
                            <p className="text-sm text-gray-400">
                              {formatDate(key.last_used_at)}
                            </p>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-gray-900 border-gray-800">
                              <DropdownMenuItem
                                className="text-red-400 focus:bg-gray-800 focus:text-red-400 cursor-pointer"
                                onClick={() => handleRevoke(key.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Revoke Key
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Usage Info */}
            <Card className="bg-gray-900 border-gray-800 p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-white font-medium">Rate Limits</p>
                  <p className="text-xs text-gray-500 mt-1">
                    API requests are limited to 1,000 requests per minute. Contact support for higher limits.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
