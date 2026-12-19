"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";

import { uploadVideo } from "@/lib/upload-video";
import { parseVideoContentType, VIDEO_CONTENT_TYPES } from "@/lib/video-types";
import { Button } from "@/components/ui/button";

const inputClass =
  "border-input bg-background focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2";

export function UploadForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file || title.trim() === "") return;

    if (!parseVideoContentType(file.type)) {
      setError("目前只支援 .webm 或 .mp4 影片");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await uploadVideo(file, title.trim());
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "上傳失敗");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm font-medium">
        標題
        <input
          type="text"
          required
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例如：手勢辨識控制簡報"
          className={inputClass}
          disabled={loading}
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium">
        影片（.webm 或 .mp4）
        <input
          type="file"
          required
          accept={VIDEO_CONTENT_TYPES.join(",")}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className={inputClass}
          disabled={loading}
        />
      </label>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" size="lg" disabled={loading}>
        {loading ? <Loader2 className="animate-spin" /> : <Upload />}
        {loading ? "上傳中…" : "上傳專案"}
      </Button>
    </form>
  );
}
