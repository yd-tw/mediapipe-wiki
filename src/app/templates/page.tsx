import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { getPresets } from "@/lib/presets";
import { PresetCard } from "@/components/preset-card";
import { PageFallback, PresetGrid } from "@/components/preset-grid";

async function AllPresets() {
  await connection();
  const presets = await getPresets();
  if (presets.length === 0) {
    return <p className="text-muted-foreground">還沒有人分享模板。</p>;
  }
  return (
    <PresetGrid>
      {presets.map((p) => (
        <PresetCard key={p.id} preset={p} />
      ))}
    </PresetGrid>
  );
}

export default function TemplatesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold sm:text-xl">公開模板</h1>
        <Link href="/templates/mine" className="text-primary text-sm underline">
          我的模板
        </Link>
      </div>
      <Suspense fallback={<PageFallback />}>
        <AllPresets />
      </Suspense>
    </main>
  );
}
