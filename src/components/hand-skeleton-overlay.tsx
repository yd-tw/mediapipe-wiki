"use client";

import { useEffect, useRef, useState } from "react";
import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

type Props =
  | {
      mode: "camera"; // 即時鏡頭（/record）
      // 通知錄影頁拿去錄
      onStreamReady?: (stream: MediaStream | null) => void;
    }
  | { mode: "file"; src: string }; // 上傳影片（/video/[id]）

const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"; // 版號要跟 package.json 一致
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// 配色
const THEMES = {
  green: { label: "經典綠線紅點", connector: "#22c55e", landmark: "#ef4444" },
  mono: { label: "白線黑點", connector: "#ffffff", landmark: "#111111" },
  ocean: { label: "藍線黃點", connector: "#3b82f6", landmark: "#facc15" },
  grape: { label: "紫線白點", connector: "#a855f7", landmark: "#ffffff" },
} as const;
type ThemeName = keyof typeof THEMES;

// 指尖編號：拇4 食8 中12 無名16 小20（同指跨手連）
const FINGER_DEFS = [
  { key: "thumb", label: "拇指", tip: 4 },
  { key: "index", label: "食指", tip: 8 },
  { key: "middle", label: "中指", tip: 12 },
  { key: "ring", label: "無名指", tip: 16 },
  { key: "pinky", label: "小指", tip: 20 },
] as const;
type FingerKey = (typeof FINGER_DEFS)[number]["key"];

// 只用原生 1080p，其他相機用 ideal 讓瀏覽器挑最接近的
const FULL_HD_CONSTRAINTS: MediaStreamConstraints = {
  video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
};

export function HandSkeletonOverlay(props: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamInfo, setStreamInfo] = useState("");
  // 迴圈在 effect 裡讀不到新 state，所以選項另外存一份在 ref
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [fingersOn, setFingersOn] = useState<Record<FingerKey, boolean>>({
    thumb: false,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
  });
  const [themeName, setThemeName] = useState<ThemeName>("green");
  const [linkColor, setLinkColor] = useState("#ffffff");
  // auto=跟隨原始比例，其他比例用 contain 置中
  const [aspect, setAspect] = useState<"auto" | "16:9" | "4:3" | "1:1">("auto");
  // 哪一區展開，null=都收起
  const [openSection, setOpenSection] = useState<"links" | "aspect" | null>(
    null,
  );
  const optionsRef = useRef({
    showSkeleton: true,
    fingers: {
      thumb: false,
      index: true,
      middle: true,
      ring: false,
      pinky: false,
    } as Record<FingerKey, boolean>,
    themeName: "green" as ThemeName,
    linkColor: "#ffffff",
  });
  useEffect(() => {
    optionsRef.current = {
      showSkeleton,
      fingers: fingersOn,
      themeName,
      linkColor,
    };
  }, [showSkeleton, fingersOn, themeName, linkColor]);

  useEffect(() => {
    let landmarker: HandLandmarker | undefined;
    let raf = 0;
    let cancelled = false;
    let lastVideoTime = -1;
    let lastTs = 0;
    const videoEl = videoRef.current;

    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_URL);
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        if (cancelled) return;

        const video = videoEl!;
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        const drawing = new DrawingUtils(ctx);

        if (props.mode === "camera") {
          const stream =
            await navigator.mediaDevices.getUserMedia(FULL_HD_CONSTRAINTS);
          video.srcObject = stream;
          if (props.mode === "camera")
            props.onStreamReady?.(canvas.captureStream(30));
        } else {
          video.src = props.src;
        }
        await video.play();
        setReady(true);

        const loop = () => {
          if (cancelled) return;
          // 時間戳要一直變大，不然後面會 throw
          if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            // 畫布跟影片同尺寸才畫得準
            if (canvas.width !== video.videoWidth) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
            }
            if (video.videoWidth > 0) {
              setStreamInfo(`${video.videoWidth}×${video.videoHeight}`);
            }
            const ts = Math.max(performance.now(), lastTs + 1);
            lastTs = ts;
            const opts = optionsRef.current;
            const theme = THEMES[opts.themeName];
            const anyFinger = FINGER_DEFS.some((f) => opts.fingers[f.key]);
            if (!opts.showSkeleton && !anyFinger) {
              // 都關閉：不跑推理也不畫
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            } else {
              const result = landmarker!.detectForVideo(video, ts);
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              if (opts.showSkeleton) {
                for (const landmarks of result.landmarks) {
                  drawing.drawConnectors(
                    landmarks,
                    HandLandmarker.HAND_CONNECTIONS,
                    {
                      color: theme.connector,
                      lineWidth: 4,
                    },
                  );
                  drawing.drawLandmarks(landmarks, {
                    color: theme.landmark,
                    radius: 6,
                  });
                }
              }
              // 雙手都有時，勾哪根就連哪根指尖
              if (anyFinger && result.landmarks.length === 2) {
                const [handA, handB] = result.landmarks;
                const P = (p: { x: number; y: number }) =>
                  [p.x * canvas.width, p.y * canvas.height] as const;
                for (const def of FINGER_DEFS) {
                  if (!opts.fingers[def.key]) continue;
                  const [x1, y1] = P(handA[def.tip]);
                  const [x2, y2] = P(handB[def.tip]);
                  ctx.beginPath();
                  ctx.moveTo(x1, y1);
                  ctx.lineTo(x2, y2);
                  ctx.strokeStyle = opts.linkColor;
                  ctx.lineWidth = 3;
                  ctx.stroke();
                  for (const [x, y] of [
                    [x1, y1],
                    [x2, y2],
                  ] as const) {
                    ctx.beginPath();
                    ctx.arc(x, y, 8, 0, Math.PI * 2);
                    ctx.fillStyle = "#ef4444";
                    ctx.fill();
                  }
                }
              }
            }
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch (e) {
        // TODO: GPU 不行時 fallback CPU（Safari 要測）
        setError(e instanceof Error ? e.message : String(e));
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      landmarker?.close();
      const stream = videoEl?.srcObject as MediaStream | undefined;
      stream?.getTracks().forEach((t) => t.stop());
      if (props.mode === "camera") props.onStreamReady?.(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      {/* 面板放這層外面，不然 canvas 會被面板高度拉長 */}
      <div
        className="relative bg-black"
        style={
          aspect === "auto"
            ? undefined
            : { aspectRatio: aspect.replace(":", " / ") }
        }
      >
        <video
          ref={videoRef}
          playsInline
          muted
          crossOrigin="anonymous"
          controls={props.mode === "file"}
          className={
            aspect === "auto"
              ? "block w-full"
              : "absolute inset-0 h-full w-full object-contain"
          }
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />
      </div>
      {!ready && !error && <p>模型載入中…</p>}
      {error && <p className="text-destructive">初始化失敗：{error}</p>}
      {/* 細項多的才展開 */}
      <div className="border-input bg-card mt-3 rounded-xl border p-3">
        <p className="mb-2 text-sm font-medium">控制面板</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="size-4"
              checked={showSkeleton}
              onChange={(e) => setShowSkeleton(e.target.checked)}
            />
            顯示骨架
          </label>
          <label className="flex items-center gap-2">
            配色
            <select
              className="border-input bg-background rounded-md border px-2 py-1"
              value={themeName}
              onChange={(e) => setThemeName(e.target.value as ThemeName)}
            >
              {Object.entries(THEMES).map(([key, t]) => (
                <option key={key} value={key}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            aria-expanded={openSection === "links"}
            onClick={() =>
              setOpenSection(openSection === "links" ? null : "links")
            }
            className={
              openSection === "links"
                ? "bg-primary text-primary-foreground rounded-lg px-3 py-1.5"
                : "bg-muted hover:bg-muted/70 rounded-lg px-3 py-1.5"
            }
          >
            手部關節連線控制 {openSection === "links" ? "▾" : "▸"}
          </button>
          <button
            type="button"
            aria-expanded={openSection === "aspect"}
            onClick={() =>
              setOpenSection(openSection === "aspect" ? null : "aspect")
            }
            className={
              openSection === "aspect"
                ? "bg-primary text-primary-foreground rounded-lg px-3 py-1.5"
                : "bg-muted hover:bg-muted/70 rounded-lg px-3 py-1.5"
            }
          >
            畫面比例 {openSection === "aspect" ? "▾" : "▸"}
          </button>
        </div>

        {openSection === "links" && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-sm">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>同指連線：</span>
              {FINGER_DEFS.map((f) => (
                <label
                  key={f.key}
                  className="flex cursor-pointer items-center gap-1.5"
                >
                  <input
                    type="checkbox"
                    className="size-4"
                    checked={fingersOn[f.key]}
                    onChange={(e) =>
                      setFingersOn((prev) => ({
                        ...prev,
                        [f.key]: e.target.checked,
                      }))
                    }
                  />
                  {f.label}
                </label>
              ))}
            </span>
            <label className="flex items-center gap-2">
              連線顏色
              <select
                className="border-input bg-background rounded-md border px-2 py-1"
                value={linkColor}
                onChange={(e) => setLinkColor(e.target.value)}
              >
                <option value="#ffffff">白色</option>
                <option value="#facc15">黃色</option>
                <option value="#22d3ee">青色</option>
                <option value="#e879f9">品紅</option>
                <option value="#111111">黑色</option>
              </select>
            </label>
            <span className="text-muted-foreground text-xs">
              雙手都入鏡時才會連線
            </span>
          </div>
        )}

        {openSection === "aspect" && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-sm">
            <label className="flex items-center gap-2">
              畫面比例
              <select
                className="border-input bg-background rounded-md border px-2 py-1"
                value={aspect}
                onChange={(e) => setAspect(e.target.value as typeof aspect)}
              >
                <option value="auto">跟隨原始（16:9）</option>
                <option value="4:3">4:3</option>
                <option value="1:1">1:1</option>
              </select>
            </label>
            <span className="text-muted-foreground text-xs">
              以完整畫面置入，超出部分補黑邊，不裁切也不變形
            </span>
          </div>
        )}

        <p className="text-muted-foreground mt-2 text-xs">
          實際串流：{streamInfo || "讀取中…"}
        </p>
      </div>
    </div>
  );
}
