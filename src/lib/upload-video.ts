export const VIDEO_CONTENT_TYPE = "video/webm";

async function readError(res: Response, fallback: string) {
  const body = await res.json().catch(() => null);
  return new Error(body?.error ?? fallback);
}

export async function uploadVideo(file: File, title: string) {
  // 1. 取得 R2 presigned URL
  const urlRes = await fetch("/api/video/upload-url", { method: "POST" });
  if (!urlRes.ok) throw await readError(urlRes, "無法取得上傳網址");
  const { uploadUrl, key } = (await urlRes.json()) as {
    uploadUrl: string;
    key: string;
  };

  // 2. 直接上傳到 R2，Content-Type 必須與簽名時一致
  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": VIDEO_CONTENT_TYPE },
    body: file,
  });
  if (!putRes.ok) throw new Error("影片上傳失敗");

  // 3. 在資料庫建立紀錄
  const createRes = await fetch("/api/video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, title }),
  });
  if (!createRes.ok) throw await readError(createRes, "建立專案失敗");

  return createRes.json();
}
