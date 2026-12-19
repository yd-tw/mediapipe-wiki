"use client";

import { useEffect, useRef, useState } from "react";
import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";
import {
  FINGERS,
  pointIndices,
  type SkeletonConfig,
} from "@/lib/skeleton-config";

type Props = { config: SkeletonConfig } & (
  | {
      mode: "camera"; // 即時鏡頭（/record）
      // 通知錄影頁拿去錄
      onStreamReady?: (stream: MediaStream | null) => void;
    }
  | { mode: "file"; src: string } // 上傳影片（/video/[id]）
);

const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"; // 版號要跟 package.json 一致
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// 只用原生 1080p，其他相機用 ideal 讓瀏覽器挑最接近的
const FULL_HD_CONSTRAINTS: MediaStreamConstraints = {
  video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
};

export function HandSkeletonOverlay(props: Props) {
  const { config } = props;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  // 迴圈在 effect 裡讀不到新 props，所以 config 另外存一份在 ref
  const configRef = useRef(config);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // 偵測參數變了才重建模型
  const { numHands, minConfidence } = config.detector;
  useEffect(() => {
    let cancelled = false;
    let created: HandLandmarker | undefined;
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_URL);
        created = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands,
          minHandDetectionConfidence: minConfidence,
          minHandPresenceConfidence: minConfidence,
          minTrackingConfidence: minConfidence,
        });
        if (cancelled) return created.close();
        landmarkerRef.current = created;
      } catch (e) {
        // TODO: GPU 不行時 fallback CPU（Safari 要測）
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
      if (created && landmarkerRef.current === created) {
        created.close();
        landmarkerRef.current = null;
      }
    };
  }, [numHands, minConfidence]);

  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    let lastVideoTime = -1;
    let lastTs = 0;
    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const drawing = new DrawingUtils(ctx);

    const draw = () => {
      const landmarker = landmarkerRef.current;
      const cfg = configRef.current;
      ctx.save();
      if (props.mode === "camera") {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      if (!landmarker) {
        ctx.restore();
        return;
      }
      // 時間戳要一直變大，不然後面會 throw
      const ts = Math.max(performance.now(), lastTs + 1);
      lastTs = ts;
      const hands = landmarker.detectForVideo(video, ts).landmarks;

      for (const hand of hands) {
        if (cfg.skeleton.show) {
          drawing.drawConnectors(hand, HandLandmarker.HAND_CONNECTIONS, {
            color: cfg.skeleton.lineColor,
            lineWidth: cfg.skeleton.lineWidth,
          });
        }
        if (cfg.landmarks.show) {
          const pts = pointIndices(cfg.landmarks.points)
            .map((i) => hand[i])
            .filter(Boolean);
          drawing.drawLandmarks(pts, {
            color: cfg.landmarks.color,
            fillColor: cfg.landmarks.color,
            radius: cfg.landmarks.radius,
          });
        }
      }

      // 雙手都有時，勾哪根就連哪根指尖
      if (hands.length === 2) {
        const [a, b] = hands;
        ctx.strokeStyle = cfg.fingerLinks.color;
        ctx.lineWidth = cfg.fingerLinks.lineWidth;
        for (const key of cfg.fingerLinks.fingers) {
          const tip = FINGERS[key]?.tip;
          if (tip === undefined) continue;
          ctx.beginPath();
          ctx.moveTo(a[tip].x * canvas.width, a[tip].y * canvas.height);
          ctx.lineTo(b[tip].x * canvas.width, b[tip].y * canvas.height);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    (async () => {
      try {
        if (props.mode === "camera") {
          const stream =
            await navigator.mediaDevices.getUserMedia(FULL_HD_CONSTRAINTS);
          // 開發模式 effect 會跑兩次，第一次已取消就把鏡頭關掉
          if (cancelled) return stream.getTracks().forEach((t) => t.stop());
          video.srcObject = stream;
          props.onStreamReady?.(canvas.captureStream(30));
        } else {
          video.src = props.src;
        }
        await video.play();
        if (cancelled) return;
        setReady(true);

        const loop = () => {
          if (cancelled) return;
          if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            // 畫布跟影片同尺寸才畫得準
            if (canvas.width !== video.videoWidth) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              setSize({ w: video.videoWidth, h: video.videoHeight });
            }
            draw();
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch (e) {
        // 被取消的那次 play() 會被中斷，不算錯
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      const stream = video.srcObject as MediaStream | null;
      stream?.getTracks().forEach((t) => t.stop());
      if (props.mode === "camera") props.onStreamReady?.(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 先用 16:9 佔位，拿到影片尺寸後再跟隨原始比例，避免版面跳動
  const ratio =
    config.aspect !== "auto"
      ? config.aspect.replace(":", " / ")
      : size
        ? `${size.w} / ${size.h}`
        : "16 / 9";
  return (
    <div>
      <div className="relative bg-black" style={{ aspectRatio: ratio }}>
        <video
          ref={videoRef}
          playsInline
          muted
          crossOrigin="anonymous"
          controls={props.mode === "file"}
          className="absolute inset-0 h-full w-full object-contain"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />
        {(!ready || error) && (
          <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-white/80">
            {error ? `初始化失敗：${error}` : "模型載入中…"}
          </p>
        )}
      </div>
      <p className="text-muted-foreground mt-1 text-xs">
        實際串流：{size ? `${size.w}×${size.h}` : "讀取中…"}
      </p>
    </div>
  );
}
