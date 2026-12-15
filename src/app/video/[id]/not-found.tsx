import Link from "next/link";

export default function VideoNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 p-4 py-20 text-center sm:p-6">
      <h1 className="text-xl font-semibold">找不到這個專案</h1>
      <p className="text-muted-foreground text-sm">
        影片可能已被刪除，或連結有誤。
      </p>
      <Link href="/" className="text-primary text-sm underline">
        回到首頁
      </Link>
    </main>
  );
}
