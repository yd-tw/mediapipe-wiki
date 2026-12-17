"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

// 我的模板：改名、刪除
export function PresetActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();

  async function rename() {
    const next = prompt("新的模板名稱", name)?.trim();
    if (!next) return;
    await fetch(`/api/presets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: next }),
    });
    router.refresh();
  }

  async function remove() {
    if (!confirm(`確定刪除「${name}」？`)) return;
    await fetch(`/api/presets/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={rename}>
        改名
      </Button>
      <Button size="sm" variant="destructive" onClick={remove}>
        刪除
      </Button>
    </>
  );
}
