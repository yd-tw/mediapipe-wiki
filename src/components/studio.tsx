"use client";

import { useState } from "react";
import Link from "next/link";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";
import { ConfigPanel } from "@/components/config-panel";
import { ChatPanel } from "@/components/chat-panel";
import { Button } from "@/components/ui/button";
import type { SkeletonConfig } from "@/lib/skeleton-config";

export function Studio({ initialConfig }: { initialConfig: SkeletonConfig }) {
  const [config, setConfig] = useState(initialConfig);
  const [status, setStatus] = useState("");

  async function save() {
    const name = prompt("模板名稱")?.trim();
    if (!name) return;
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, config }),
    });
    setStatus(
      res.ok
        ? `已儲存「${name}」`
        : res.status === 401
          ? "請先登入"
          : "儲存失敗",
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="flex flex-col gap-3 lg:col-span-2">
        <HandSkeletonOverlay mode="camera" config={config} />
        <ConfigPanel config={config} onChange={setConfig} />
        <div className="flex items-center gap-3 text-sm">
          <Button onClick={save}>儲存為模板</Button>
          {status && <span className="text-muted-foreground">{status}</span>}
          <Link href="/templates/mine" className="text-primary underline">
            我的模板
          </Link>
        </div>
      </div>
      <ChatPanel config={config} onConfig={setConfig} />
    </div>
  );
}
