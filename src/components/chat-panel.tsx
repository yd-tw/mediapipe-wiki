"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { SkeletonConfig } from "@/lib/skeleton-config";

type Message = { role: "user" | "assistant"; content: string };

type Props = {
  config: SkeletonConfig;
  onConfig: (config: SkeletonConfig) => void;
};

export function ChatPanel({ config, onConfig }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, config }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { reply: string; config: SkeletonConfig | null } =
        await res.json();
      if (data.config) onConfig(data.config);
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages([
        ...next,
        { role: "assistant", content: `出錯了：${String(err)}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-input bg-card flex h-[70vh] flex-col rounded-xl border">
      <p className="border-b p-3 text-sm font-medium">AI 樣式助手</p>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3 text-sm">
        {messages.length === 0 && (
          <p className="text-muted-foreground">
            試試看：「把骨架改成紫色，點變大一點」
          </p>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={
              m.role === "user"
                ? "bg-primary text-primary-foreground max-w-[85%] self-end rounded-lg px-3 py-2"
                : "bg-muted max-w-[85%] self-start rounded-lg px-3 py-2"
            }
          >
            {m.content}
          </p>
        ))}
        {loading && <p className="text-muted-foreground">思考中…</p>}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t p-3">
        <input
          className="border-input bg-background flex-1 rounded-md border px-3 py-1.5 text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="描述你想要的樣式…"
        />
        <Button type="submit" disabled={loading}>
          送出
        </Button>
      </form>
    </div>
  );
}
