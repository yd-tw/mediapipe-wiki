import Link from "next/link";
import type { ReactNode } from "react";

import type { PresetItem } from "@/lib/presets";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function PresetCard({
  preset,
  children,
}: {
  preset: PresetItem;
  children?: ReactNode; // 額外操作按鈕（我的模板用）
}) {
  const { id, name, config, createdAt, user } = preset;
  // 色塊預覽：骨架、關鍵點、雙手連線
  const colors = [
    config.skeleton.lineColor,
    config.landmarks.color,
    config.fingerLinks.color,
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="line-clamp-1">{name}</CardTitle>
        <CardDescription>
          {user.name} · {createdAt.toLocaleDateString("zh-TW")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex gap-2">
        {colors.map((c, i) => (
          <span
            key={i}
            className="size-8 rounded-md border"
            style={{ background: c }}
          />
        ))}
      </CardContent>
      <CardFooter className="gap-2">
        <Link
          href={`/record?preset=${id}`}
          className={buttonVariants({ size: "sm" })}
        >
          套用
        </Link>
        {children}
      </CardFooter>
    </Card>
  );
}
