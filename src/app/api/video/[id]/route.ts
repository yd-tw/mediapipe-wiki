// src/app/api/videos/[id]/route.ts
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { deleteObject } from "@/lib/r2";
import { headers } from "next/headers";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (title === "" || title.length > 100) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  // 非本人一律當作不存在
  const result = await prisma.video.updateMany({
    where: { id, userId: session.user.id },
    data: { title },
  });

  if (result.count === 0)
    return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json({ id, title });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const video = await prisma.video.findUnique({ where: { id } });
  if (!video) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (video.userId !== session.user.id) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.video.delete({ where: { id } });
  try {
    await deleteObject(video.videoKey);
  } catch (e) {
    console.error("R2 delete failed, orphan key:", video.videoKey, e);
  }
  return new Response(null, { status: 204 });
}
