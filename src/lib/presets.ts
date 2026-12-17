import prisma from "@/lib/prisma";
import type { SkeletonConfig } from "@/lib/skeleton-config";

// 不給 userId = 所有人的公開模板
export async function getPresets(userId?: string) {
  const presets = await prisma.preset.findMany({
    where: userId ? { userId } : undefined,
    select: {
      id: true,
      name: true,
      config: true,
      createdAt: true,
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return presets.map((p) => ({ ...p, config: p.config as SkeletonConfig }));
}

export type PresetItem = Awaited<ReturnType<typeof getPresets>>[number];

export async function getPresetConfig(id: string) {
  const preset = await prisma.preset.findUnique({ where: { id } });
  return (preset?.config as SkeletonConfig | undefined) ?? null;
}
