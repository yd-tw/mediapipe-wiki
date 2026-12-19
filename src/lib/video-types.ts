// 允許上傳的影片格式與對應副檔名，前後端共用
const VIDEO_EXTENSIONS = {
  "video/webm": "webm",
  "video/mp4": "mp4",
} as const;

export type VideoContentType = keyof typeof VIDEO_EXTENSIONS;

export const VIDEO_CONTENT_TYPES = Object.keys(
  VIDEO_EXTENSIONS,
) as VideoContentType[];

// 去掉 ;codecs=... 等參數，例如 "video/mp4;codecs=avc1" → "video/mp4"；不支援的格式回 null
export function parseVideoContentType(type: unknown): VideoContentType | null {
  if (typeof type !== "string") return null;
  const base = type.split(";")[0].trim().toLowerCase();
  return VIDEO_CONTENT_TYPES.find((t) => t === base) ?? null;
}

export function getVideoExtension(type: VideoContentType) {
  return VIDEO_EXTENSIONS[type];
}
