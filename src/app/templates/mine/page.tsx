import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getPresets } from "@/lib/presets";
import { PresetCard } from "@/components/preset-card";
import { PresetActions } from "@/components/preset-actions";
import { PageFallback, PresetGrid } from "@/components/preset-grid";

async function MyPresets() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const presets = await getPresets(session.user.id);
  if (presets.length === 0) {
    return (
      <p className="text-muted-foreground">
        還沒有模板，到工作室調好樣式後按「儲存為模板」。
      </p>
    );
  }
  return (
    <PresetGrid>
      {presets.map((p) => (
        <PresetCard key={p.id} preset={p}>
          <PresetActions id={p.id} name={p.name} />
        </PresetCard>
      ))}
    </PresetGrid>
  );
}

export default function MyTemplatesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <h1 className="mb-6 text-lg font-semibold sm:text-xl">我的模板</h1>
      <Suspense fallback={<PageFallback />}>
        <MyPresets />
      </Suspense>
    </main>
  );
}
