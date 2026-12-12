import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const health = searchParams.get("health");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = user.roleDef.isMd
    ? {}
    : { id: { in: user.projectIds } };

  if (status && status !== "ALL") where.status = status;
  if (health && health !== "ALL") where.health = health;
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { location: { contains: q } },
      { code: { contains: q } },
    ];
  }

  const projects = await prisma.project.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!user.roleDef.permissions.canCreateProjects && !user.roleDef.isMd) {
    return NextResponse.json({ error: "Forbidden: You cannot create projects." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, location, totalValue, startDate, targetDate, description, status } = body;
    if (!name || !location) {
      return NextResponse.json({ error: "Project name and location are required." }, { status: 400 });
    }

    const count = await prisma.project.count();
    const code = `PRJ-${String(count + 1).padStart(3, "0")}`;

    const project = await prisma.project.create({
      data: {
        code,
        name: String(name).trim(),
        location: String(location).trim(),
        status: status || "ONGOING",
        health: "ON_TRACK",
        progressPct: 0,
        totalValue: Number(totalValue) || 10000000,
        spentAmount: 0,
        startDate: startDate || "01 Feb 2026",
        targetDate: targetDate || "31 Dec 2026",
        imageUrl: "/images/project-1.svg",
        description: description || "",
      },
    });

    await prisma.projectMember.create({
      data: { projectId: project.id, userId: user.id, roleInProject: "LEAD" },
    });

    await logAudit(user.id, "CREATE", "Project", project.id, `Created project ${project.name}`);
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("Create project error:", err);
    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
