import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;

  if (!user.roleDef.isMd && !user.projectIds.includes(id)) {
    return NextResponse.json({ error: "Forbidden: Not assigned to this project." }, { status: 403 });
  }

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      units: true,
      tasks: { include: { assignedTo: { select: { name: true, designation: true } } } },
      siteUpdates: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      indents: true,
      purchaseOrders: { include: { vendor: { select: { name: true } } } },
      members: { include: { user: { select: { id: true, name: true, empCode: true, designation: true } } } },
      documents: {
        where: user.roleDef.permissions.canViewConfidentialMd ? {} : { isConfidentialMd: false },
      },
    },
  });

  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  return NextResponse.json({ project });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  if (!user.roleDef.isMd && !user.roleDef.permissions.canCreateProjects) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.project.update({
    where: { id },
    data: {
      status: body.status ?? undefined,
      health: body.health ?? undefined,
      progressPct: body.progressPct !== undefined ? Number(body.progressPct) : undefined,
      description: body.description ?? undefined,
    },
  });

  await logAudit(user.id, "UPDATE", "Project", id, `Updated project ${updated.name}`);
  return NextResponse.json({ project: updated });
}
