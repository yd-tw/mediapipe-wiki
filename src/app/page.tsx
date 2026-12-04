import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowRight,} from "lucide-react";
import { UserNav } from "@/components/user-nav";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";


async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-background/80 sticky top-0 z-10 border-b backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            MediaPipe Wiki
          </Link>
          <UserNav />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-4 py-20">
        <section className="flex flex-col items-center gap-6 text-center">
          <Badge>專案分享網</Badge>
          <h1 className="max-w-2xl text-4xl">
            一起整理 <span className="text-primary">MediaPipe</span> 的實戰筆記
          </h1>
          <p>
            從手勢、臉部到姿態估計，收錄範例、參數說明與踩坑紀錄。
          </p>
          <div className="flex gap-3">
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              開始使用
              <ArrowRight data-icon="inline-end" />
            </Link>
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
      </main>

      <Separator />

      <footer className="text-muted-foreground mx-auto w-full px-4 py-6 text-center">
        © <CurrentYear /> MediaPipe Wiki
      </footer>
    </div>
  );
}
