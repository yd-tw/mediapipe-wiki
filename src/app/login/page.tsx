"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, GraduationCap, Loader2 } from "lucide-react";

import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  async function handleLogin(provider: "google" | "ntou") {
    setLoading(true);
    try {
      await signIn.social({ provider, callbackURL: "/" });
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="bg-muted/40 flex flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <Link
            href="/"
            className="bg-primary/10 text-primary mx-auto mb-2 flex size-12 items-center justify-center rounded-xl"
          >
            <BookOpen className="size-6" />
          </Link>
          <CardTitle className="text-xl">歡迎回來</CardTitle>
          <CardDescription>登入 MediaPipe Wiki 以繼續</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button
            size="lg"
            className="w-full"
            disabled={loading}
            onClick={() => handleLogin("ntou")}
          >
            {loading ? <Loader2 className="animate-spin" /> : <GraduationCap />}
            使用海大帳號登入
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            disabled={loading}
            onClick={() => handleLogin("google")}
          >
            {loading ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
            使用 Google 帳號登入
          </Button>
        </CardContent>
        <CardFooter className="text-muted-foreground justify-center text-center text-xs">
          登入即表示你同意本站的服務條款與隱私權政策。
        </CardFooter>
      </Card>
    </div>
  );
}
