"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bot,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Headphones,
  ShoppingCart,
  Calendar,
  Wrench,
  HelpCircle,
  Check,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const templates = [
  {
    id: "customer-support",
    name: "Customer Support",
    icon: Headphones,
    description: "Handle inquiries, complaints, and provide assistance",
    color: "bg-blue-600",
  },
  {
    id: "sales",
    name: "Sales Assistant",
    icon: ShoppingCart,
    description: "Qualify leads and schedule product demos",
    color: "bg-green-600",
  },
  {
    id: "appointment",
    name: "Appointment Booking",
    icon: Calendar,
    description: "Schedule, reschedule, and manage appointments",
    color: "bg-purple-600",
  },
  {
    id: "technical",
    name: "Technical Support",
    icon: Wrench,
    description: "Troubleshoot issues and provide technical help",
    color: "bg-orange-600",
  },
  {
    id: "general",
    name: "General Assistant",
    icon: HelpCircle,
    description: "Versatile agent for various use cases",
    color: "bg-gray-600",
  },
  {
    id: "custom",
    name: "Start from Scratch",
    icon: Sparkles,
    description: "Build a completely custom agent",
    color: "bg-violet-600",
  },
];

export default function NewAgentPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [agentData, setAgentData] = useState({
    name: "",
    description: "",
    language: "tr",
  });
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    setIsCreating(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    router.push("/agents/1/builder");
  };

  const canProceed = step === 1 ? !!selectedTemplate : !!agentData.name;

  return (
    <div className="flex flex-col h-full">
      <Header title="Create Agent" />

      <div className="flex-1 overflow-auto">
        {/* Sub Header */}
        <div className="border-b border-gray-800 bg-gray-900/50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/agents" className="text-gray-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h2 className="text-lg font-semibold text-white">Create New Agent</h2>
                <p className="text-sm text-gray-500">Step {step} of 2</p>
              </div>
            </div>
            {/* Progress */}
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                step >= 1 ? "bg-violet-600 text-white" : "bg-gray-800 text-gray-500"
              )}>
                {step > 1 ? <Check className="w-4 h-4" /> : "1"}
              </div>
              <div className="w-12 h-0.5 bg-gray-800">
                <div className={cn(
                  "h-full bg-violet-600 transition-all",
                  step > 1 ? "w-full" : "w-0"
                )} />
              </div>
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                step >= 2 ? "bg-violet-600 text-white" : "bg-gray-800 text-gray-500"
              )}>
                2
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-w-4xl mx-auto">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white">Choose a Template</h3>
                <p className="text-gray-500 mt-2">
                  Start with a pre-configured template or build from scratch
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <Card
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={cn(
                      "p-6 cursor-pointer transition-all",
                      selectedTemplate === template.id
                        ? "bg-violet-600/20 border-violet-500"
                        : "bg-gray-900 border-gray-800 hover:border-gray-700"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-lg flex items-center justify-center",
                        template.color
                      )}>
                        <template.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">{template.name}</h4>
                        <p className="text-sm text-gray-500 mt-1">{template.description}</p>
                      </div>
                      {selectedTemplate === template.id && (
                        <div className="w-6 h-6 bg-violet-600 rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white">Basic Information</h3>
                <p className="text-gray-500 mt-2">
                  Give your agent a name and description
                </p>
              </div>

              <Card className="bg-gray-900 border-gray-800 p-6 max-w-xl mx-auto">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-gray-300">
                      Agent Name <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="name"
                      placeholder="e.g. Customer Support Assistant"
                      value={agentData.name}
                      onChange={(e) => setAgentData({ ...agentData, name: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-gray-300">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Describe what this agent does..."
                      value={agentData.description}
                      onChange={(e) => setAgentData({ ...agentData, description: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-300">Primary Language</Label>
                    <Select
                      value={agentData.language}
                      onValueChange={(v) => setAgentData({ ...agentData, language: v })}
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
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => step === 1 ? router.push("/agents") : setStep(1)}
              className="border-gray-700 text-gray-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {step === 1 ? "Cancel" : "Back"}
            </Button>

            {step === 1 ? (
              <Button
                onClick={() => setStep(2)}
                disabled={!canProceed}
                className="bg-violet-600 hover:bg-violet-700"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleCreate}
                disabled={!canProceed || isCreating}
                className="bg-violet-600 hover:bg-violet-700"
              >
                {isCreating ? (
                  <>Creating...</>
                ) : (
                  <>
                    <Bot className="w-4 h-4 mr-2" />
                    Create Agent
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
