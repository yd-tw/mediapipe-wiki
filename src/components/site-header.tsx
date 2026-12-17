import Link from "next/link";
import { UserNav } from "@/components/user-nav";

export function SiteHeader() {
  return (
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
  );
}
