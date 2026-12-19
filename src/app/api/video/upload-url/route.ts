import { auth } from "@/lib/auth";
import { createUploadUrl } from "@/lib/r2";
import { getVideoExtension, parseVideoContentType } from "@/lib/video-types";
import { headers } from "next/headers";
import { randomUUID } from "node:crypto";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const contentType = parseVideoContentType(body?.contentType);
  if (!contentType) {
    return Response.json({ error: "Unsupported video type" }, { status: 400 });
  }

  const key = `videos/${session.user.id}/${randomUUID()}.${getVideoExtension(contentType)}`;
  const uploadUrl = await createUploadUrl(key, contentType);

  return Response.json({ uploadUrl, key });
}
