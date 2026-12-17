import { Suspense } from "react";

import { Studio } from "@/components/studio";
import { PageFallback } from "@/components/preset-grid";
import { getPresetConfig } from "@/lib/presets";
import { DEFAULT_CONFIG } from "@/lib/skeleton-config";

// 網址帶 ?preset=<id> 就載入該模板
async function StudioWithPreset({ presetId }: { presetId?: string }) {
  const config = presetId ? await getPresetConfig(presetId) : null;
  return <Studio initialConfig={config ?? DEFAULT_CONFIG} />;
}

export default function StudioPage({ searchParams }: PageProps<"/studio">) {
  return (
    <main className="mx-auto w-full max-w-7xl p-4 sm:p-6">
      <h1 className="mb-4 text-lg font-semibold sm:text-xl">骨架樣式工作室</h1>
      <Suspense fallback={<PageFallback />}>
        {searchParams.then(({ preset }) => (
          <StudioWithPreset
            presetId={typeof preset === "string" ? preset : undefined}
          />
        ))}
      </Suspense>
    </main>
  );
}
