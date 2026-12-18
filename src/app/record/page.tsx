import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getPresets } from "@/lib/presets";
import { Studio } from "@/components/studio";

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

export default function RecordPage() {
  // 不 await：版面先出來，模板列表在側欄裡串流載入
  const data = Promise.all([getPresets(), getUserId()]);
  return (
    <main className="flex flex-1 flex-col">
      <Studio data={data} />
    </main>
  );
}
