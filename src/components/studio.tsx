"use client";

import { useEffect, useRef, useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";
import { ConfigPanel } from "@/components/config-panel";
import { ChatPanel } from "@/components/chat-panel";
import { PresetSidebar, type PresetData } from "@/components/preset-sidebar";
import { Button } from "@/components/ui/button";
import { DEFAULT_CONFIG } from "@/lib/skeleton-config";

// Chrome 錄 webm、Safari 錄 mp4，挑一個支援的
const MIME_CANDIDATES = ['video/webm;codecs="vp9"', "video/webm", "video/mp4"];

type Props = { data: PresetData };

export function Studio({ data }: Props) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // 左右側欄開合
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [recording, setRecording] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileExt, setFileExt] = useState("webm");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!recording) return;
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
    const mimeType = MIME_CANDIDATES.find((m) =>
      MediaRecorder.isTypeSupported(m),
    );
    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined,
    );
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      setPreviewUrl(URL.createObjectURL(blob));
      setFileExt(recorder.mimeType.includes("mp4") ? "mp4" : "webm");
      setRecording(false);
    };
    recorder.start(250);
    recorderRef.current = recorder;
    setPreviewUrl(null);
    setSeconds(0);
    setRecording(true);
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  return (
    // 左：模板列表；中：置中的影片與面板；右：聊天（手機版依序往下排）
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside
        className={`order-2 h-[50vh] shrink-0 ${leftOpen ? "" : "hidden"} border-t lg:sticky lg:top-14 lg:order-none lg:h-[calc(100vh-3.5rem)] lg:w-64 lg:border-t-0 lg:border-r`}
      >
        <PresetSidebar
          data={data}
          config={config}
          selectedId={selectedId}
          onApply={(p) => {
            setConfig(p.config);
            setSelectedId(p.id);
          }}
        />
      </aside>
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-3 p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={leftOpen ? "收合模板列表" : "展開模板列表"}
            onClick={() => setLeftOpen(!leftOpen)}
          >
            <PanelLeft />
          </Button>
          <h1 className="flex-1 text-center text-lg font-semibold sm:text-xl">
            即時手指追蹤
          </h1>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={rightOpen ? "收合聊天" : "展開聊天"}
            onClick={() => setRightOpen(!rightOpen)}
          >
            <PanelRight />
          </Button>
        </div>
        <HandSkeletonOverlay
          mode="camera"
          config={config}
          onStreamReady={(stream) => {
            streamRef.current = stream;
          }}
        />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {!recording ? (
            <Button onClick={startRecording}>開始錄影</Button>
          ) : (
            <Button variant="destructive" onClick={stopRecording}>
              停止（{seconds} 秒）
            </Button>
          )}
        </div>
        <ConfigPanel config={config} onChange={setConfig} />
        {previewUrl && (
          <div>
            <p className="mb-2 text-sm font-medium">錄影預覽</p>
            <video
              src={previewUrl}
              controls
              playsInline
              className="w-full rounded-lg"
            />
            <a
              href={previewUrl}
              download={`mediapipe-record.${fileExt}`}
              className="text-primary mt-2 inline-block text-sm underline"
            >
              下載錄影檔
            </a>
          </div>
        )}
      </div>
      <aside
        className={`order-3 h-[70vh] shrink-0 ${rightOpen ? "" : "hidden"} border-t lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-96 lg:border-t-0 lg:border-l`}
      >
        <ChatPanel config={config} onConfig={setConfig} />
      </aside>
    </div>
  );
}
