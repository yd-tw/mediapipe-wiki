import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { UserNav } from "@/components/user-nav";
import { Separator } from "@/components/ui/separator";
import { ProjectCard } from "@/components/project-card";
import { getProjects } from "@/lib/projects";
import Hero from "@/components/Hero";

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

export default async function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-background/80 sticky top-0 z-10 border-b backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            MediaPipe Wiki
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/record" className="hover:underline">
              工作室
            </Link>
            <Link href="/templates" className="hover:underline">
              模板
            </Link>
            <UserNav />
          </nav>
        </div>
      </header>

      <Hero />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-4 py-20">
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
