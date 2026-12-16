"use client";

import { useState } from "react";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";
import { ConfigPanel } from "@/components/config-panel";
import { ChatPanel } from "@/components/chat-panel";
import type { SkeletonConfig } from "@/lib/skeleton-config";

export function Studio({ initialConfig }: { initialConfig: SkeletonConfig }) {
  const [config, setConfig] = useState(initialConfig);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="flex flex-col gap-3 lg:col-span-2">
        <HandSkeletonOverlay mode="camera" config={config} />
        <ConfigPanel config={config} onChange={setConfig} />
      </div>
      <ChatPanel config={config} onConfig={setConfig} />
    </div>
  );
}
