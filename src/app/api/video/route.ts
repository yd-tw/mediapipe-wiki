// src/app/api/videos/route.ts
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getPublicUrl, objectExists } from "@/lib/r2";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const key = body?.key;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (typeof key !== "string" || title === "" || title.length > 100) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  if (!key.startsWith(`videos/${session.user.id}/`)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!(await objectExists(key))) {
    return Response.json({ error: "File not uploaded" }, { status: 400 });
  }

  try {
    const video = await prisma.video.create({
      data: { title, videoKey: key, userId: session.user.id },
    });
    return Response.json(video, { status: 201 });
  } catch (e) {
    if (
      typeof e === "object" &&
      e !== null &&
      "code" in e &&
      e.code === "P2002"
    ) {
      return Response.json({ error: "Already registered" }, { status: 409 });
    }
    throw e; // 其他錯誤交給 Next 回 500
  }
}

export async function GET() {
  const videos = await prisma.video.findMany({
    select: {
      id: true,
      title: true,
      createdAt: true,
      videoKey: true,
      user: { select: { name: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const result = videos.map((v) => ({
    id: v.id,
    title: v.title,
    createdAt: v.createdAt,
    videoKey: v.videoKey,
    videoUrl: getPublicUrl(v.videoKey),
    user: v.user,
  }));

  return Response.json(result);
}
