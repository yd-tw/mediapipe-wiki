import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { auth } from "@/lib/auth";
import { UploadForm } from "@/components/upload-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function AuthedUploadForm() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  return <UploadForm />;
}

export default function UploadPage() {
  return (
    <div className="bg-muted/40 flex flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground mb-2 flex w-fit items-center gap-1 text-sm"
          >
            <ArrowLeft className="size-4" />
            回首頁
          </Link>
          <CardTitle className="text-xl">上傳專案</CardTitle>
          <CardDescription>分享你的 MediaPipe 作品影片</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={
              <div className="flex justify-center py-8">
                <Loader2 className="text-muted-foreground animate-spin" />
              </div>
            }
          >
            <AuthedUploadForm />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
