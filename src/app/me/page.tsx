import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getUserVideos } from "@/lib/projects";

async function MyProfile() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const videos = await getUserVideos(session.user.id);

  if (videos.length === 0) {
    return <p className="text-muted-foreground">你還沒有上傳任何影片。</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {videos.map((video) => (
        <li key={video.id}>{video.title}</li>
      ))}
    </ul>
  );
}

export default function MePage() {
  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <h1 className="text-xl font-semibold">個人頁面</h1>
      <Suspense fallback={<p>載入中…</p>}>
        <MyProfile />
      </Suspense>
    </main>
  );
}
