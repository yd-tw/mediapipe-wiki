"use client";

import { useState, type ComponentProps } from "react";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";
import { ConfigPanel } from "@/components/config-panel";
import { DEFAULT_CONFIG } from "@/lib/skeleton-config";

type OverlayProps = ComponentProps<typeof HandSkeletonOverlay>;
type Props = OverlayProps extends infer P
  ? P extends OverlayProps
    ? Omit<P, "config">
    : never
  : never;

// 骨架畫面 + 參數面板，設定只存在本頁
export function SkeletonPlayer(props: Props) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  return (
    <div className="flex flex-col gap-3">
      <HandSkeletonOverlay {...props} config={config} />
      <ConfigPanel config={config} onChange={setConfig} />
    </div>
  );
}
