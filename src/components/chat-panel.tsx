"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SkeletonConfig } from "@/lib/skeleton-config";

type Message = { role: "user" | "assistant"; content: string };

type Props = {
  config: SkeletonConfig;
  onConfig: (config: SkeletonConfig) => void;
};

const SUGGESTIONS = [
  "把骨架改成紫色，點變大一點",
  "只顯示指尖，用霓虹藍",
  "雙手食指和中指連起來，線用黃色",
];

export function ChatPanel({ config, onConfig }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // 有新訊息就捲到最下面
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    text = text.trim();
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

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <div className="bg-card flex h-full flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-4 text-sm font-medium">
        <Bot className="size-4" />
        AI 樣式助手
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 text-sm">
        {messages.length === 0 && (
          <div className="text-muted-foreground mt-auto flex flex-col gap-2">
            <p>用一句話描述想要的骨架樣式，設定會即時套用。</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="hover:bg-muted rounded-lg border px-3 py-2 text-left"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={
              m.role === "user"
                ? "bg-primary text-primary-foreground max-w-[85%] self-end rounded-2xl rounded-br-sm px-3 py-2 whitespace-pre-wrap"
                : "bg-muted max-w-[85%] self-start rounded-2xl rounded-bl-sm px-3 py-2 whitespace-pre-wrap"
            }
          >
            {m.content}
          </p>
        ))}
        {loading && (
          <p className="bg-muted text-muted-foreground self-start rounded-2xl rounded-bl-sm px-3 py-2">
            思考中…
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={onSubmit} className="shrink-0 border-t p-3">
        <div className="border-input bg-background focus-within:ring-ring/50 flex items-end gap-2 rounded-xl border p-2 focus-within:ring-2">
          <textarea
            rows={2}
            className="flex-1 resize-none bg-transparent px-1 text-sm outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              // Enter 送出，Shift+Enter 換行（輸入法選字中不送）
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="描述你想要的樣式…"
          />
          <Button
            type="submit"
            size="icon-sm"
            aria-label="送出"
            disabled={loading || !input.trim()}
          >
            <SendHorizontal />
          </Button>
        </div>
      </form>
    </div>
  );
}
