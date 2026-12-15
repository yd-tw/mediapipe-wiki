"use client";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Page() {
  const { data: session } = useSession();

  return (
    <section className="flex flex-col items-center gap-6 text-center mt-8">
      <Badge>專案分享網</Badge>
      <h1 className="max-w-2xl text-4xl">
        一起整理 <span className="text-primary">MediaPipe</span> 的實戰筆記
      </h1>
      <p>從手勢、臉部到姿態估計，收錄範例、參數說明與踩坑紀錄。</p>
      <div className="flex gap-3">
        {session ? (
          <Link href="/record" className={buttonVariants({ size: "lg" })}>
            紀錄
            <ArrowRight data-icon="inline-end" />
          </Link>
        ) : (
          <Link href="/login" className={buttonVariants({ size: "lg" })}>
            開始使用
            <ArrowRight data-icon="inline-end" />
          </Link>
        )}
        <a
          href="https://ai.google.dev/edge/mediapipe/solutions/guide"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          官方文件
        </a>
      </div>
    </section>
  );
}
