"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  PanelLeft,
  PanelRight,
  Upload,
} from "lucide-react";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";
import { ConfigPanel } from "@/components/config-panel";
import { ChatPanel } from "@/components/chat-panel";
import { PresetSidebar, type PresetData } from "@/components/preset-sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { DEFAULT_CONFIG } from "@/lib/skeleton-config";
import { uploadVideo } from "@/lib/upload-video";
import { getVideoExtension, parseVideoContentType } from "@/lib/video-types";

// 優先使用含 Opus 音訊的 WebM；Safari 等瀏覽器則退回支援的格式
const MIME_CANDIDATES = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "video/mp4",
];

type Props = { data: PresetData };

export function Studio({ data }: Props) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // 左右側欄開合；左側模板列表預設收起保持版面整潔
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);
  // 骨架參數面板預設收起，需要時再展開
  const [showConfig, setShowConfig] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const requestingMicRef = useRef(false);
  const mountedRef = useRef(false);
  const [recording, setRecording] = useState(false);
  const [requestingMic, setRequestingMic] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileExt, setFileExt] = useState("webm");
  const [seconds, setSeconds] = useState(0);
  const router = useRouter();
  const [recordedFile, setRecordedFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.stop();
      }
      micStreamRef.current?.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    };
  }, []);

  async function startRecording() {
    const videoStream = streamRef.current;
    if (
      !videoStream
        ?.getVideoTracks()
        .some((track) => track.readyState === "live") ||
      recorderRef.current?.state === "recording" ||
      requestingMicRef.current
    ) {
      return;
    }

    requestingMicRef.current = true;
    setRequestingMic(true);
    setRecordingError(null);
    let micStream: MediaStream | null = null;

    try {
      // 只在使用者開始錄影時索取麥克風權限，拒絕麥克風不會影響相機預覽。
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        micStream.getTracks().forEach((track) => track.stop());
        micStream = null;
        return;
      }
      const audioTracks = micStream.getAudioTracks();
      if (audioTracks.length === 0) {
        throw new Error("沒有取得麥克風音訊，請檢查麥克風裝置後重試。");
      }

      // 畫布串流保留骨架影像，再加入麥克風音訊軌供 MediaRecorder 一起錄製。
      const recordingStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioTracks,
      ]);
      const mimeType = MIME_CANDIDATES.find((m) =>
        MediaRecorder.isTypeSupported(m),
      );
      const recorder = new MediaRecorder(
        recordingStream,
        mimeType ? { mimeType } : undefined,
      );
      micStreamRef.current = micStream;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
        setPreviewUrl(URL.createObjectURL(blob));
        // 留下錄好的檔案本身供上傳；格式去掉 ;codecs=...，只留 video/webm 或 video/mp4
        const contentType = parseVideoContentType(recorder.mimeType);
        const ext = contentType ? getVideoExtension(contentType) : "webm";
        setFileExt(ext);
        setRecordedFile(
          new File([blob], `mediapipe-record.${ext}`, {
            type: contentType ?? recorder.mimeType,
          }),
        );
        micStreamRef.current?.getTracks().forEach((track) => track.stop());
        micStreamRef.current = null;
        setRecording(false);
      };
      recorder.start(250);
      recorderRef.current = recorder;
      setRecordedFile(null);
      setUploadError(null);
      setPreviewUrl(null);
      setSeconds(0);
      setRecording(true);
    } catch (error) {
      micStream?.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
      if (mountedRef.current) {
        if (
          error instanceof DOMException &&
          ["NotAllowedError", "PermissionDeniedError"].includes(error.name)
        ) {
          setRecordingError(
            "麥克風權限遭拒，請在瀏覽器網站設定中允許麥克風後重試。",
          );
        } else if (
          error instanceof DOMException &&
          error.name === "NotFoundError"
        ) {
          setRecordingError("找不到可用的麥克風，請確認裝置已連接。");
        } else {
          setRecordingError(
            error instanceof Error ? error.message : "無法啟動錄影，請重試。",
          );
        }
      }
    } finally {
      requestingMicRef.current = false;
      if (mountedRef.current) setRequestingMic(false);
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  async function handleUpload() {
    if (!recordedFile || uploadTitle.trim() === "" || uploading) return;
    setUploading(true);
    setUploadError(null);
    try {
      await uploadVideo(recordedFile, uploadTitle.trim());
      router.push("/");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "上傳失敗";
      setUploadError(message === "Unauthorized" ? "請先登入才能上傳" : message);
      setUploading(false);
    }
  }

  const canUpload =
    recordedFile !== null && parseVideoContentType(recordedFile.type) !== null;

  return (
    // 左：模板列表；中：置中的影片與面板；右：聊天（手機版依序往下排）
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* 桌面版側欄用寬度動畫平滑開合（像 YouTube），置中欄跟著推移、不跳格 */}
      <aside
        className={`order-2 h-[50vh] shrink-0 ${leftOpen ? "" : "hidden lg:block"} border-t lg:sticky lg:top-14 lg:order-none lg:h-[calc(100vh-3.5rem)] lg:border-t-0 lg:overflow-hidden lg:transition-all lg:duration-300 ${leftOpen ? "lg:w-64 lg:border-r" : "lg:w-0 lg:border-r-0"}`}
      >
        <div className="h-full lg:w-64">
          <PresetSidebar
            data={data}
            config={config}
            selectedId={selectedId}
            onApply={(p) => {
              setConfig(p.config);
              setSelectedId(p.id);
            }}
          />
        </div>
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
        <div className="flex justify-end">
          {!recording ? (
            <Button onClick={startRecording} size="sm" disabled={requestingMic}>
              {requestingMic && <Loader2 className="animate-spin" />}
              {requestingMic ? "等待麥克風權限…" : "開始錄影"}
            </Button>
          ) : (
            <Button
              variant="destructive"
              onClick={stopRecording}
              size="sm"
            >
              停止（{seconds} 秒）
            </Button>
          )}
        </div>
        <p className="text-muted-foreground text-xs">
          開始錄影時會要求麥克風權限，請允許存取以錄下人聲。
        </p>
        {recordingError && (
          <p role="alert" className="text-destructive text-sm">
            {recordingError}
          </p>
        )}
        <div>
          <Button
            variant="ghost"
            onClick={() => setShowConfig(!showConfig)}
            aria-expanded={showConfig}
            className="w-full justify-between"
          >
            <span>骨架參數面板</span>
            {showConfig ? <ChevronUp /> : <ChevronDown />}
          </Button>
          {previewUrl && (
            <p className="text-muted-foreground px-1 text-sm">
              已錄好的預覽不會隨設定改變；這裡調整只影響鏡頭畫面與下一次錄影。
            </p>
          )}
          {showConfig && <ConfigPanel config={config} onChange={setConfig} />}
        </div>
        {previewUrl && (
          <div>
            <p className="mb-2 text-sm font-medium">錄影預覽</p>
            <video
              src={previewUrl}
              controls
              playsInline
              className="bg-black aspect-video w-full rounded-lg object-contain"
            />
            <div className="mt-3 flex flex-col gap-2 text-sm">
              {recordedFile &&
                (canUpload ? (
                  <label className="flex flex-col gap-2 font-medium">
                    影片標題
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder="例如：手勢辨識控制簡報"
                      disabled={uploading}
                      className="border-input bg-background focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2"
                    />
                  </label>
                ) : (
                  <p className="text-muted-foreground">
                    目前錄影格式為 {recordedFile.type || "未知格式"}，上傳只支援
                    WebM 或 MP4（下載功能不受影響）。
                  </p>
                ))}
              {uploadError && (
                <p className="text-destructive">{uploadError}</p>
              )}
              <div className="flex items-center justify-end gap-2">
                <a
                  href={previewUrl}
                  download={`mediapipe-record.${fileExt}`}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                  })}
                >
                  下載錄影檔
                </a>
                {canUpload && (
                  <Button
                    onClick={handleUpload}
                    disabled={uploading || uploadTitle.trim() === ""}
                    size="sm"
                  >
                    {uploading ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Upload />
                    )}
                    {uploading ? "上傳中…" : "上傳專案"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <aside
        className={`order-3 h-[70vh] shrink-0 ${rightOpen ? "" : "hidden lg:block"} border-t lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden lg:transition-all lg:duration-300 ${rightOpen ? "lg:w-96 lg:border-l" : "lg:w-0 lg:border-l-0"}`}
      >
        <div className="h-full lg:w-96">
          <ChatPanel config={config} onConfig={setConfig} />
        </div>
      </aside>
    </div>
  );
}
