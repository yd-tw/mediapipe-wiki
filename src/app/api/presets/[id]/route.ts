import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// 只能改、刪自己的模板
async function ownWhere(ctx: RouteContext<"/api/presets/[id]">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id } = await ctx.params;
  return { id, userId: session.user.id };
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/presets/[id]">,
) {
  const where = await ownWhere(ctx);
  if (!where) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { name } = await request.json();
  const { count } = await prisma.preset.updateMany({ where, data: { name } });
  return new Response(null, { status: count ? 204 : 404 });
}

export async function DELETE(
  _req: Request,
  ctx: RouteContext<"/api/presets/[id]">,
) {
  const where = await ownWhere(ctx);
  if (!where) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { count } = await prisma.preset.deleteMany({ where });
  return new Response(null, { status: count ? 204 : 404 });
}
