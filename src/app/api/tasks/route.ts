import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: Record<string, unknown> = user.roleDef.isMd
    ? {}
    : { OR: [{ assignedToId: user.id }, { projectId: { in: user.projectIds } }] };

  if (status && status !== "ALL") where.status = status;

  const [tasks, siteUpdates, projects, users] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        project: { select: { name: true } },
        assignedTo: { select: { id: true, name: true, designation: true } },
        assignedBy: { select: { name: true, designation: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteUpdate.findMany({
      include: { project: { select: { name: true } }, user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({ select: { id: true, name: true } }),
    prisma.user.findMany({ select: { id: true, name: true, designation: true } }),
  ]);

  return NextResponse.json({ tasks, siteUpdates, projects, users });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.roleCode === "MD_2") {
    return NextResponse.json({ error: "Forbidden: MD 2 has view-only access." }, { status: 403 });
  }

  const body = await req.json();
  if (body.action === "ADD_SITE_UPDATE") {
    const update = await prisma.siteUpdate.create({
      data: {
        projectId: body.projectId,
        userId: user.id,
        title: body.title,
        description: body.description,
        category: body.category || "UPDATE",
        blockInfo: body.blockInfo || "Block A",
      },
    });
    await logAudit(user.id, "CREATE", "SiteUpdate", update.id, `Added site update: ${update.title}`);
    return NextResponse.json({ siteUpdate: update }, { status: 201 });
  }

  const task = await prisma.task.create({
    data: {
      title: body.title,
      description: body.description || "",
      category: body.category || "Material Procurement",
      linkedIndentId: body.linkedIndentId || null,
      attachmentUrl: body.attachmentUrl || null,
      projectId: body.projectId,
      blockInfo: body.blockInfo || "General",
      assignedToId: body.assignedToId || user.id,
      assignedById: user.id,
      status: "PENDING",
      priority: body.priority || "MEDIUM",
      progressPct: 0,
      startDate: body.startDate || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      dueDate: body.dueDate || "Today, 5:00 PM",
    },
  });

  if (task.assignedToId && task.assignedToId !== user.id) {
    await prisma.notification.create({
      data: {
        userId: task.assignedToId,
        title: "New Task Assigned",
        message: `${task.title} • Due: ${task.dueDate}`,
        link: "/tasks",
      },
    });
  }

  await logAudit(user.id, "CREATE", "Task", task.id, `Created task: ${task.title}`);
  return NextResponse.json({ task }, { status: 201 });
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.roleCode === "MD_2") {
      return NextResponse.json({ error: "Forbidden: MD 2 has view-only access." }, { status: 403 });
    }

    const body = await req.json();
    const {
      id,
      status,
      progressPct,
      title,
      description,
      category,
      priority,
      dueDate,
      assignedToId,
      projectId,
      blockInfo,
      attachmentUrl,
    } = body;

    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Task not found." }, { status: 404 });

    const nextStatus = status ?? existing.status;
    const updated = await prisma.task.update({
      where: { id },
      data: {
        title: title ?? undefined,
        description: description ?? undefined,
        category: category ?? undefined,
        priority: priority ?? undefined,
        dueDate: dueDate ?? undefined,
        assignedToId: assignedToId ?? undefined,
        projectId: projectId ?? undefined,
        blockInfo: blockInfo ?? undefined,
        attachmentUrl: attachmentUrl ?? undefined,
        status: nextStatus,
        progressPct:
          progressPct !== undefined
            ? Number(progressPct)
            : nextStatus === "COMPLETED"
            ? 100
            : nextStatus === "PROCESSING" && existing.progressPct === 0
            ? 25
            : undefined,
        completedAt: nextStatus === "COMPLETED" ? new Date() : undefined,
      },
    });

    if (nextStatus === "COMPLETED" && existing.assignedById && existing.assignedById !== user.id) {
      await prisma.notification.create({
        data: {
          userId: existing.assignedById,
          title: "Task Completed",
          message: `${user.name} completed "${updated.title}".`,
          link: "/tasks/assign",
        },
      });
    }

    await logAudit(user.id, "UPDATE", "Task", id, `Updated task ${updated.title} -> ${updated.status} (${updated.progressPct}%)`);
    return NextResponse.json({ task: updated });
  } catch (err) {
    console.error("Task PATCH error:", err);
    return NextResponse.json({ error: "Failed to update task status." }, { status: 500 });
  }
}
