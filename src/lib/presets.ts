import prisma from "@/lib/prisma";
import type { SkeletonConfig } from "@/lib/skeleton-config";

// 所有人的模板都公開
export async function getPresets() {
  const presets = await prisma.preset.findMany({
    select: {
      id: true,
      name: true,
      config: true,
      userId: true,
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return presets.map((p) => ({ ...p, config: p.config as SkeletonConfig }));
}

export type PresetItem = Awaited<ReturnType<typeof getPresets>>[number];
