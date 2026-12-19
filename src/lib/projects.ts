import prisma from "@/lib/prisma";
import { getPublicUrl } from "@/lib/r2";

export type Project = Awaited<ReturnType<typeof getProjects>>[number];

export async function getProjects(take = 12) {
  const videos = await prisma.video.findMany({
    select: {
      id: true,
      title: true,
      createdAt: true,
      videoKey: true,
      user: { select: { name: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });

  return videos.map((v) => ({
    id: v.id,
    title: v.title,
    createdAt: v.createdAt,
    videoUrl: getPublicUrl(v.videoKey),
    user: v.user,
  }));
}

export type MyVideo = Awaited<ReturnType<typeof getUserVideos>>[number];

export async function getUserVideos(userId: string) {
  const videos = await prisma.video.findMany({
    where: { userId },
    select: {
      id: true,
      title: true,
      createdAt: true,
      videoKey: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return videos.map((v) => ({
    id: v.id,
    title: v.title,
    createdAt: v.createdAt,
    videoUrl: getPublicUrl(v.videoKey),
  }));
}
