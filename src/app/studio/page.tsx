import { Studio } from "@/components/studio";
import { DEFAULT_CONFIG } from "@/lib/skeleton-config";

export default function StudioPage() {
  return (
    <main className="mx-auto w-full max-w-7xl p-4 sm:p-6">
      <h1 className="mb-4 text-lg font-semibold sm:text-xl">骨架樣式工作室</h1>
      <Studio initialConfig={DEFAULT_CONFIG} />
    </main>
  );
}
