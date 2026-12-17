"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";

import type { PresetItem } from "@/lib/presets";
import type { SkeletonConfig } from "@/lib/skeleton-config";
import { Button } from "@/components/ui/button";
import { NameDialog } from "@/components/name-dialog";

type Props = {
  presets: PresetItem[];
  userId: string | null;
  config: SkeletonConfig;
  selectedId: string | null;
  onApply: (preset: PresetItem) => void;
};

// 模板列表：點一下套用，自己的可以改名、刪除；存檔後重新抓列表
export function PresetSidebar({
  presets,
  userId,
  config,
  selectedId,
  onApply,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState<PresetItem | null>(null);

  async function save(name: string) {
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, config }),
    });
    setStatus(res.ok ? `已儲存「${name}」` : "儲存失敗");
    router.refresh();
  }

  async function rename(p: PresetItem, name: string) {
    await fetch(`/api/presets/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    router.refresh();
  }

  async function remove(p: PresetItem) {
    if (!confirm(`確定刪除「${p.name}」？`)) return;
    await fetch(`/api/presets/${p.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="bg-card flex h-full flex-col">
      <div className="flex shrink-0 flex-col gap-1 border-b p-3">
        <Button
          onClick={() => (userId ? setSaving(true) : setStatus("請先登入"))}
        >
          <Plus data-icon="inline-start" />
          儲存目前設定
        </Button>
        {status && (
          <p className="text-muted-foreground text-center text-xs">{status}</p>
        )}
      </div>

      <ul className="flex-1 overflow-y-auto p-2 text-sm">
        {presets.length === 0 && (
          <li className="text-muted-foreground p-2">還沒有模板</li>
        )}
        {presets.map((p) => (
          <li key={p.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => onApply(p)}
              onKeyDown={(e) => e.key === "Enter" && onApply(p)}
              className={`group flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 ${
                p.id === selectedId ? "bg-muted" : "hover:bg-muted/60"
              }`}
            >
              <span className="flex shrink-0 -space-x-1">
                {[
                  p.config.skeleton.lineColor,
                  p.config.landmarks.color,
                  p.config.fingerLinks.color,
                ].map((c, i) => (
                  <span
                    key={i}
                    className="size-3.5 rounded-full border"
                    style={{ background: c }}
                  />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="text-muted-foreground block truncate text-xs">
                  {p.user.name}
                </span>
              </span>
              {p.userId === userId && (
                <span className="flex shrink-0 gap-1 lg:hidden lg:group-hover:flex">
                  <button
                    type="button"
                    aria-label="改名"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRenaming(p);
                    }}
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="刪除"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      remove(p);
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      <NameDialog
        open={saving}
        title="儲存為模板"
        onClose={() => setSaving(false)}
        onSubmit={save}
      />
      <NameDialog
        key={renaming?.id}
        open={!!renaming}
        title="重新命名"
        defaultValue={renaming?.name}
        onClose={() => setRenaming(null)}
        onSubmit={(name) => renaming && rename(renaming, name)}
      />
    </div>
  );
}
