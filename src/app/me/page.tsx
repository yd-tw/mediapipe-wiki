import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getUserVideos } from "@/lib/projects";
import { MyVideoList } from "@/components/my-video-list";

async function MyProfile() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const videos = await getUserVideos(session.user.id);

  return <MyVideoList videos={videos} />;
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
