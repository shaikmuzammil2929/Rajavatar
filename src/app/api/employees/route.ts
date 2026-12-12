import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword, logAudit } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const canViewAll = user.roleDef.isMd || user.roleDef.permissions.canManageHr;

  const [employees, attendance, leaves, payroll] = await Promise.all([
    prisma.user.findMany({
      where: canViewAll ? {} : { id: user.id },
      select: {
        id: true,
        empCode: true,
        name: true,
        email: true,
        mobile: true,
        roleCode: true,
        designation: true,
        department: true,
        status: true,
        salaryMonthly: canViewAll || true,
        bankAccount: true,
      },
      orderBy: { empCode: "asc" },
    }),
    prisma.attendanceRecord.findMany({
      where: canViewAll ? {} : { userId: user.id },
      include: { user: { select: { name: true, empCode: true, designation: true } } },
      orderBy: { date: "desc" },
    }),
    prisma.leaveRequest.findMany({
      where: canViewAll ? {} : { userId: user.id },
      include: { user: { select: { name: true, empCode: true, designation: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payrollRecord.findMany({
      where: canViewAll ? {} : { userId: user.id },
      include: { user: { select: { name: true, empCode: true, designation: true } } },
      orderBy: { year: "desc" },
    }),
  ]);

  return NextResponse.json({ employees, attendance, leaves, payroll });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.action === "APPLY_LEAVE") {
    const leave = await prisma.leaveRequest.create({
      data: {
        userId: user.id,
        leaveType: body.leaveType || "Casual Leave",
        fromDate: body.fromDate,
        toDate: body.toDate,
        days: Number(body.days) || 1,
        reason: body.reason || "Personal",
        status: "PENDING",
      },
    });
    await prisma.approvalRequest.create({
      data: {
        refNo: `LV-${Date.now().toString().slice(-5)}`,
        type: "LEAVE_REQUEST",
        title: "Employee Leave",
        subtitle: `${user.empCode} (${user.name}) • ${body.fromDate} – ${body.toDate}`,
        projectName: "HR & Operations",
        amount: 0,
        requestedById: user.id,
        policy: "SINGLE_MD",
        targetEntityId: leave.id,
      },
    });
    await logAudit(user.id, "CREATE", "LeaveRequest", leave.id, `Applied for ${leave.leaveType}`);
    return NextResponse.json({ leave }, { status: 201 });
  }

  if (body.action === "MARK_ATTENDANCE") {
    const today = body.date || new Date().toISOString().slice(0, 10);
    const rec = await prisma.attendanceRecord.upsert({
      where: { userId_date: { userId: user.id, date: today } },
      update: { status: body.status || "PRESENT", checkIn: body.checkIn || "09:00 AM" },
      create: { userId: user.id, date: today, status: body.status || "PRESENT", checkIn: body.checkIn || "09:00 AM" },
    });
    return NextResponse.json({ attendance: rec });
  }

  if (body.action === "CREATE_EMPLOYEE") {
    if (!user.roleDef.isMd && !user.roleDef.permissions.canManageHr) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const count = await prisma.user.count();
    const empCode = `RC-${String(count + 1020)}`;
    const passwordHash = await hashPassword("Password@123");
    const created = await prisma.user.create({
      data: {
        empCode,
        name: body.name,
        username: body.username || empCode.toLowerCase(),
        email: body.email,
        mobile: body.mobile,
        passwordHash,
        roleCode: body.roleCode || "GENERAL_EMPLOYEE",
        designation: body.designation || "General Employee",
        department: body.department || "Operations",
        salaryMonthly: Number(body.salaryMonthly) || 25000,
      },
    });
    await logAudit(user.id, "CREATE", "User", created.id, `Created employee ${created.name}`);
    return NextResponse.json({ employee: created }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
