"use client";

import type { ReactNode } from "react";
import {
  FINGERS,
  type FingerKey,
  type SkeletonConfig,
} from "@/lib/skeleton-config";

type Props = {
  config: SkeletonConfig;
  onChange: (config: SkeletonConfig) => void;
};

const inputCls = "border-input bg-background rounded-md border px-2 py-1";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-sm first:border-t-0 first:pt-0">
      <span className="w-16 shrink-0 font-medium">{label}</span>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex items-center gap-1.5">
      {label}
      {children}
    </label>
  );
}

// 依 config 產生的參數面板：改面板即時改畫面，AI 改 config 面板也跟著變
export function ConfigPanel({ config, onChange }: Props) {
  // 只改某一區的部分欄位
  function set<K extends Exclude<keyof SkeletonConfig, "aspect">>(
    key: K,
    patch: Partial<SkeletonConfig[K]>,
  ) {
    onChange({ ...config, [key]: { ...config[key], ...patch } });
  }

  const { skeleton, landmarks, fingerLinks, detector } = config;
  const pointsMode = Array.isArray(landmarks.points)
    ? "custom"
    : landmarks.points;

  return (
    <div className="border-input bg-card flex flex-col gap-3 rounded-xl border p-3">
      <Row label="骨架">
        <Field label="顯示">
          <input
            type="checkbox"
            className="size-4"
            checked={skeleton.show}
            onChange={(e) => set("skeleton", { show: e.target.checked })}
          />
        </Field>
        <Field label="顏色">
          <input
            type="color"
            value={skeleton.lineColor}
            onChange={(e) => set("skeleton", { lineColor: e.target.value })}
          />
        </Field>
        <Field label={`線寬 ${skeleton.lineWidth}`}>
          <input
            type="range"
            min={1}
            max={20}
            value={skeleton.lineWidth}
            onChange={(e) => set("skeleton", { lineWidth: +e.target.value })}
          />
        </Field>
      </Row>

      <Row label="關鍵點">
        <Field label="顯示">
          <input
            type="checkbox"
            className="size-4"
            checked={landmarks.show}
            onChange={(e) => set("landmarks", { show: e.target.checked })}
          />
        </Field>
        <Field label="顏色">
          <input
            type="color"
            value={landmarks.color}
            onChange={(e) => set("landmarks", { color: e.target.value })}
          />
        </Field>
        <Field label={`大小 ${landmarks.radius}`}>
          <input
            type="range"
            min={1}
            max={20}
            value={landmarks.radius}
            onChange={(e) => set("landmarks", { radius: +e.target.value })}
          />
        </Field>
        <Field label="範圍">
          <select
            className={inputCls}
            value={pointsMode}
            onChange={(e) =>
              set("landmarks", {
                points:
                  e.target.value === "custom"
                    ? [0, 4, 8]
                    : (e.target.value as "all" | "tips"),
              })
            }
          >
            <option value="all">全部</option>
            <option value="tips">只有指尖</option>
            <option value="custom">自訂</option>
          </select>
        </Field>
        {Array.isArray(landmarks.points) && (
          <input
            className={`${inputCls} w-40`}
            defaultValue={landmarks.points.join(",")}
            key={landmarks.points.join(",")}
            placeholder="例如 0,4,8"
            onBlur={(e) =>
              set("landmarks", {
                points: e.target.value
                  .split(",")
                  .map(Number)
                  .filter((n) => Number.isInteger(n)),
              })
            }
          />
        )}
      </Row>

      <Row label="雙手連線">
        {(Object.keys(FINGERS) as FingerKey[]).map((key) => (
          <Field key={key} label={FINGERS[key].label}>
            <input
              type="checkbox"
              className="size-4"
              checked={fingerLinks.fingers.includes(key)}
              onChange={(e) =>
                set("fingerLinks", {
                  fingers: e.target.checked
                    ? [...fingerLinks.fingers, key]
                    : fingerLinks.fingers.filter((f) => f !== key),
                })
              }
            />
          </Field>
        ))}
        <Field label="顏色">
          <input
            type="color"
            value={fingerLinks.color}
            onChange={(e) => set("fingerLinks", { color: e.target.value })}
          />
        </Field>
        <Field label={`線寬 ${fingerLinks.lineWidth}`}>
          <input
            type="range"
            min={1}
            max={20}
            value={fingerLinks.lineWidth}
            onChange={(e) => set("fingerLinks", { lineWidth: +e.target.value })}
          />
        </Field>
      </Row>

      <Row label="偵測">
        <Field label="手數">
          <select
            className={inputCls}
            value={detector.numHands}
            onChange={(e) => set("detector", { numHands: +e.target.value })}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
          </select>
        </Field>
        <Field label={`信心值 ${detector.minConfidence}`}>
          <input
            type="range"
            min={0.1}
            max={0.9}
            step={0.1}
            value={detector.minConfidence}
            onChange={(e) =>
              set("detector", { minConfidence: +e.target.value })
            }
          />
        </Field>
        <Field label="畫面比例">
          <select
            className={inputCls}
            value={config.aspect}
            onChange={(e) =>
              onChange({
                ...config,
                aspect: e.target.value as SkeletonConfig["aspect"],
              })
            }
          >
            <option value="auto">跟隨原始</option>
            <option value="16:9">16:9</option>
            <option value="4:3">4:3</option>
            <option value="1:1">1:1</option>
          </select>
        </Field>
      </Row>
    </div>
  );
}
