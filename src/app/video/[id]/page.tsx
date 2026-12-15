import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import prisma from "@/lib/prisma";
import { getPublicUrl } from "@/lib/r2";
import { HandSkeletonOverlay } from "@/components/hand-skeleton-overlay";

async function VideoDetail({ id }: { id: string }) {
  const video = await prisma.video.findUnique({
    where: { id },
    select: {
      title: true,
      videoKey: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });

  if (!video) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold sm:text-xl">{video.title}</h1>
        <p className="text-muted-foreground text-sm">
          {video.user.name} · {video.createdAt.toLocaleDateString("zh-TW")}
        </p>
      </div>
      <HandSkeletonOverlay mode="file" src={getPublicUrl(video.videoKey)} />
    </div>
  );
}

export default function VideoPage({ params }: PageProps<"/video/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Link
        href="/"
        className="text-muted-foreground hover:text-foreground mb-4 flex w-fit items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" />
        回首頁
      </Link>
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="text-muted-foreground animate-spin" />
          </div>
        }
      >
        {params.then(({ id }) => (
          <VideoDetail id={id} />
        ))}
      </Suspense>
    </main>
  );
}
