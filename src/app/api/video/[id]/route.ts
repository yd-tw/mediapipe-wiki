// src/app/api/videos/[id]/route.ts
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { deleteObject } from "@/lib/r2"; // 下面會補
import { headers } from "next/headers";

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
