"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Trash2, X } from "lucide-react";

import type { MyVideo } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const inputClass =
  "border-input bg-background focus-visible:ring-ring/50 w-full rounded-md border px-3 py-1.5 text-sm outline-none focus-visible:ring-2";

async function readError(res: Response, fallback: string) {
  const body = await res.json().catch(() => null);
  return new Error(body?.error ?? fallback);
}

function MyVideoCard({ video }: { video: MyVideo }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(video.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function saveTitle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = title.trim();
    if (next === "") return;
    if (next === video.title) {
      setEditing(false);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/video/${video.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: next }),
      });
      if (!res.ok) throw await readError(res, "修改標題失敗");
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "修改標題失敗");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("確定要刪除？此動作無法復原。")) return;

    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/video/${video.id}`, { method: "DELETE" });
      if (!res.ok) throw await readError(res, "刪除失敗");
      // 成功時不解除 busy：重新整理後這張卡片就會消失
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "刪除失敗");
      setBusy(false);
    }
  }

  function startEditing() {
    setTitle(video.title);
    setError(null);
    setEditing(true);
  }

  return (
    <Card className="overflow-hidden pt-0">
      <video
        src={video.videoUrl}
        controls
        preload="metadata"
        className="bg-muted aspect-video w-full"
      />
      <CardHeader>
        {editing ? (
          <form onSubmit={saveTitle} className="flex items-center gap-1">
            <input
              type="text"
              required
              autoFocus
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
              aria-label="影片標題"
              className={inputClass}
              disabled={busy}
            />
            <Button
              type="submit"
              size="icon-sm"
              aria-label="儲存標題"
              disabled={busy || title.trim() === ""}
            >
              {busy ? <Loader2 className="animate-spin" /> : <Check />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="取消編輯"
              disabled={busy}
              onClick={() => setEditing(false)}
            >
              <X />
            </Button>
          </form>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/video/${video.id}`}
                className="line-clamp-1 font-medium hover:underline"
              >
                {video.title}
              </Link>
              <p className="text-muted-foreground text-sm">
                {video.createdAt.toLocaleDateString("zh-TW")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="修改標題"
                disabled={busy}
                onClick={startEditing}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="刪除影片"
                disabled={busy}
                onClick={remove}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        )}
      </CardHeader>

      {error && (
        <CardContent>
          <p className="text-destructive text-sm">{error}</p>
        </CardContent>
      )}
    </Card>
  );
}

export function MyVideoList({ videos }: { videos: MyVideo[] }) {
  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-muted-foreground">你還沒有上傳任何影片。</p>
        <Link href="/upload" className="text-primary text-sm underline">
          上傳第一支影片
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <MyVideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
