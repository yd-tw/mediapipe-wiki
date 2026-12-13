import { auth } from "@/lib/auth";
import { createUploadUrl } from "@/lib/r2";
import { headers } from "next/headers";
import { randomUUID } from "node:crypto";

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const key = `videos/${session.user.id}/${randomUUID()}.webm`;
  const uploadUrl = await createUploadUrl(key);

  return Response.json({ uploadUrl, key });
}
