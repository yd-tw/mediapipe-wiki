"use client";

import Link from "next/link";
import { LogOut, Upload } from "lucide-react";

import { signOut, useSession } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";

export function UserNav() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return <div className="bg-muted size-8 animate-pulse rounded-full" />;
  }

  if (!session) {
    return (
      <Link href="/login" className={buttonVariants({ size: "sm" })}>
        登入
      </Link>
    );
  }

  const { name, image } = session.user;

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/upload"
        className={buttonVariants({ size: "sm", variant: "outline" })}
      >
        <Upload data-icon="inline-start" />
        上傳
      </Link>
      <Link
        href="/me"
        aria-label="個人頁面"
        className="flex items-center gap-2 rounded-lg hover:opacity-80"
      >
        <Avatar>
          {image && <AvatarImage src={image} alt={name} />}
          <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="hidden text-sm font-medium sm:inline">{name}</span>
      </Link>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="登出"
        onClick={() => signOut()}
      >
        <LogOut />
      </Button>
    </div>
  );
}
