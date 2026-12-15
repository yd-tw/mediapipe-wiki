import Link from "next/link";

import type { Project } from "@/lib/projects";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ProjectCard({ project }: { project: Project }) {
  const { id, title, videoUrl, createdAt, user } = project;

  return (
    <Card className="overflow-hidden pt-0">
      <video
        src={videoUrl}
        controls
        preload="metadata"
        className="bg-muted aspect-video w-full"
      />
      <CardHeader>
        <CardTitle className="line-clamp-1">
          <Link href={`/video/${id}`} className="hover:underline">
            {title}
          </Link>
        </CardTitle>
        <CardDescription>
          {createdAt.toLocaleDateString("zh-TW")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-2">
        <Avatar className="size-6">
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback>{user.name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="text-muted-foreground text-sm">{user.name}</span>
      </CardContent>
    </Card>
  );
}
