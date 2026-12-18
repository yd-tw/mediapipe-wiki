import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// 把目前設定存成新模板
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { name, config } = await request.json();
  const preset = await prisma.preset.create({
    data: { name, config, userId: session.user.id },
  });
  return Response.json(preset, { status: 201 });
}
