import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { VideoContentType } from "./video-types";

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
  // 新版 SDK 預設會在 presigned URL 加上空內容的 checksum，導致實際上傳被 R2 拒絕
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

export async function createUploadUrl(
  key: string,
  contentType: VideoContentType,
) {
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(r2, command, { expiresIn: 300 }); // 300 秒，可調
}

export async function objectExists(key: string) {
  try {
    await r2.send(
      new HeadObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key }),
    );
    return true;
  } catch (e) {
    if (e instanceof Error && e.name === "NotFound") return false;
    throw e;
  }
}

export async function deleteObject(key: string) {
  await r2.send(
    new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key }),
  );
}

export function getPublicUrl(key: string) {
  return `${process.env.R2_PUBLIC_BASE_URL!.replace(/\/$/, "")}/${key}`;
}
