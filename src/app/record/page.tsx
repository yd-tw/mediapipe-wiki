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

export default function RecordPage({ searchParams }: PageProps<"/record">) {
  return (
    <main className="flex flex-1 flex-col">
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
