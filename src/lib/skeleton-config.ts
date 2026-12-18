import { z } from "zod";

// 指尖編號：拇4 食8 中12 無名16 小20
export const FINGERS = {
  thumb: { label: "拇指", tip: 4 },
  index: { label: "食指", tip: 8 },
  middle: { label: "中指", tip: 12 },
  ring: { label: "無名指", tip: 16 },
  pinky: { label: "小指", tip: 20 },
} as const;
export type FingerKey = keyof typeof FINGERS;
const fingerKeys = Object.keys(FINGERS) as [FingerKey, ...FingerKey[]];

const color = z.string().describe("CSS 顏色，例如 #22c55e");

// 同一份 schema 給 TS 型別和 AI 結構化輸出用
export const skeletonConfigSchema = z.object({
  skeleton: z.object({
    show: z.boolean(),
    lineColor: color,
    lineWidth: z.number().describe("線寬 px，建議 1~20"),
  }),
  landmarks: z.object({
    show: z.boolean(),
    color,
    radius: z.number().describe("點半徑 px，建議 1~20"),
    points: z
      .union([z.enum(["all", "tips"]), z.array(z.number().int())])
      .describe('"all" 全部 21 點、"tips" 只有指尖，或索引陣列 0~20'),
  }),
  fingerLinks: z.object({
    fingers: z.array(z.enum(fingerKeys)).describe("雙手入鏡時要連線的同名指尖"),
    color,
    lineWidth: z.number(),
  }),
  detector: z.object({
    numHands: z.number().int().describe("1 或 2"),
    minConfidence: z.number().describe("0~1"),
  }),
  aspect: z.enum(["auto", "16:9", "4:3", "1:1"]).describe("畫面比例"),
});

export type SkeletonConfig = z.infer<typeof skeletonConfigSchema>;

export const DEFAULT_CONFIG: SkeletonConfig = {
  skeleton: { show: true, lineColor: "#22c55e", lineWidth: 4 },
  landmarks: { show: true, color: "#ef4444", radius: 6, points: "all" },
  fingerLinks: { fingers: ["index", "middle"], color: "#ffffff", lineWidth: 3 },
  detector: { numHands: 2, minConfidence: 0.5 },
  aspect: "auto",
};

export function pointIndices(points: SkeletonConfig["landmarks"]["points"]) {
  if (points === "all") return Array.from({ length: 21 }, (_, i) => i);
  if (points === "tips") return Object.values(FINGERS).map((f) => f.tip);
  return points;
}
