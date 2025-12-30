"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { agentsApi, Agent, AgentCreate, AgentUpdate } from "@/lib/api";

interface AgentFormProps {
  agent?: Agent;
  isEdit?: boolean;
}

export function AgentForm({ agent, isEdit = false }: AgentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: agent?.name || "",
    description: agent?.description || "",
    system_prompt: agent?.system_prompt || "Sen yardımcı bir Türkçe asistansın. Kısa ve öz cevaplar ver.",
    language: agent?.language || "tr",
    voice_id: agent?.voice_id || "leyla",
    voice_speed: agent?.voice_speed || 1.0,
    llm_model: agent?.llm_model || "gpt-4o-mini-realtime-preview",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEdit && agent) {
        await agentsApi.update(agent.id, formData as AgentUpdate);
      } else {
        await agentsApi.create(formData as AgentCreate);
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!agent || !confirm("Bu agent'ı silmek istediğinizden emin misiniz?")) return;

    setLoading(true);
    try {
      await agentsApi.delete(agent.id);
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silme hatası");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Temel Bilgiler</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Agent Adı</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Örn: Müşteri Hizmetleri"
              required
              className="bg-gray-900 border-gray-700"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Açıklama</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Kısa açıklama"
              className="bg-gray-900 border-gray-700"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="system_prompt">System Prompt</Label>
            <Textarea
              id="system_prompt"
              value={formData.system_prompt}
              onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
              placeholder="Agent'ın davranışını belirleyen prompt"
              rows={6}
              required
              className="bg-gray-900 border-gray-700"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Ses Ayarları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="language">Dil</Label>
              <select
                id="language"
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full h-10 px-3 rounded-md bg-gray-900 border border-gray-700 text-white"
              >
                <option value="tr">Türkçe</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="voice_id">Ses</Label>
              <select
                id="voice_id"
                value={formData.voice_id}
                onChange={(e) => setFormData({ ...formData, voice_id: e.target.value })}
                className="w-full h-10 px-3 rounded-md bg-gray-900 border border-gray-700 text-white"
              >
                <option value="leyla">Leyla (Kadın)</option>
                <option value="emre">Emre (Erkek)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="voice_speed">Ses Hızı: {formData.voice_speed}x</Label>
            <input
              type="range"
              id="voice_speed"
              min="0.5"
              max="2.0"
              step="0.1"
              value={formData.voice_speed}
              onChange={(e) => setFormData({ ...formData, voice_speed: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Model Ayarları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="llm_model">LLM Model</Label>
            <select
              id="llm_model"
              value={formData.llm_model}
              onChange={(e) => setFormData({ ...formData, llm_model: e.target.value })}
              className="w-full h-10 px-3 rounded-md bg-gray-900 border border-gray-700 text-white"
            >
              <option value="gpt-4o-mini-realtime-preview">GPT-4o Mini Realtime (Hızlı)</option>
              <option value="gpt-4o-realtime-preview">GPT-4o Realtime (Gelişmiş)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
          {error}
        </div>
      )}

      <div className="flex gap-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? "Kaydediliyor..." : isEdit ? "Güncelle" : "Oluştur"}
        </Button>
        {isEdit && (
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={loading}>
            Sil
          </Button>
        )}
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading}>
          İptal
        </Button>
      </div>
    </form>
  );
}
