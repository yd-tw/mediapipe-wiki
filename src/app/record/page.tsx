// src/app/record/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";
import { Button } from "@/components/ui/button";

// 依序挑瀏覽器支援的錄影格式：Chrome 是 webm，Safari 是 mp4
const MIME_CANDIDATES = ['video/webm;codecs="vp9"', "video/webm", "video/mp4"];

export default function RecordPage() {
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [recording, setRecording] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileExt, setFileExt] = useState("webm"); // 實際錄到的格式（Safari 是 mp4）
  const [seconds, setSeconds] = useState(0);

  // 錄影計時（每秒 +1，停止歸零）
  useEffect(() => {
    if (!recording) return;
    setSeconds(0);
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function startRecording() {
    const stream = streamRef.current;
    if (!stream || recorderRef.current?.state === "recording") return;
    const mimeType = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m));
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
      setFileExt(recorder.mimeType.includes("mp4") ? "mp4" : "webm");
      setRecording(false);
    };
    recorder.start(250);
    recorderRef.current = recorder;
    setPreviewUrl(null);
    setRecording(true);
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <h1 className="text-lg font-semibold sm:text-xl">即時手指追蹤</h1>
      <HandSkeletonOverlay
        mode="camera"
        onStreamReady={(stream) => {
          streamRef.current = stream;
        }}
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!recording ? (
          <Button type="button" onClick={startRecording}>
            開始錄影
          </Button>
        ) : (
          <Button type="button" variant="destructive" onClick={stopRecording}>
            停止（{seconds} 秒）
          </Button>
        )}
        <span className="text-muted-foreground text-xs">
          錄到的是原始鏡頭畫面（不含骨架）；播放頁可再疊骨架。上傳功能待接 R2。
        </span>
      </div>

      {previewUrl && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium">錄影預覽</p>
          <video src={previewUrl} controls playsInline className="w-full rounded-lg" />
          <div className="mt-2 flex gap-2">
            <a
              href={previewUrl}
              download={`mediapipe-record.${fileExt}`}
              className="text-primary text-sm underline"
            >
              下載錄影檔
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
