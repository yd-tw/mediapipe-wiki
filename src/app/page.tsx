import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { UserNav } from "@/components/user-nav";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ProjectCard } from "@/components/project-card";
import { getProjects } from "@/lib/projects";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function ProjectList() {
  await connection();
  const projects = await getProjects();

  if (projects.length === 0) {
    return (
      <p className="text-muted-foreground py-12 text-center">
        目前還沒有專案，登入後成為第一個分享的人吧！
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}

function ProjectListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="bg-muted h-64 animate-pulse rounded-xl" />
      ))}
    </div>
  );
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
          <p>從手勢、臉部到姿態估計，收錄範例、參數說明與踩坑紀錄。</p>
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

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-semibold">最新專案</h2>
          <Suspense fallback={<ProjectListSkeleton />}>
            <ProjectList />
          </Suspense>
        </section>
      </main>

      <Separator />

      <footer className="text-muted-foreground mx-auto w-full px-4 py-6 text-center">
        © <CurrentYear /> MediaPipe Wiki
      </footer>
    </div>
  );
}
