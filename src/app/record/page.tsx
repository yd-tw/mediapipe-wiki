import { Suspense } from "react";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getPresets } from "@/lib/presets";
import { Studio } from "@/components/studio";

async function StudioWithData() {
  const [presets, session] = await Promise.all([
    getPresets(),
    auth.api.getSession({ headers: await headers() }),
  ]);
  return <Studio presets={presets} userId={session?.user.id ?? null} />;
}

export default function RecordPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense
        fallback={
          <p className="text-muted-foreground py-12 text-center">載入中…</p>
        }
      >
        <StudioWithData />
      </Suspense>
    </main>
  );
}
