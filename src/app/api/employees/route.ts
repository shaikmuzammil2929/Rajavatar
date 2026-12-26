import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword, logAudit } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const canViewAll = user.roleDef.isMd || user.roleDef.permissions.canManageHr;

  const [employees, attendance, leaves, payroll, officeRequests, projects] = await Promise.all([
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
        salaryMonthly: true,
        bankAccount: true,
        projectMembers: { select: { projectId: true } },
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
    prisma.officeRequest.findMany({ orderBy: { id: "desc" } }),
    prisma.project.findMany({ select: { id: true, name: true } }),
  ]);

  return NextResponse.json({ employees, attendance, leaves, payroll, officeRequests, projects });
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

  if (body.action === "REVIEW_LEAVE") {
    if (!user.roleDef.isMd && !user.roleDef.permissions.canManageHr) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const nextStatus = body.decision === "APPROVED" ? "APPROVED" : "REJECTED";
    const updated = await prisma.leaveRequest.update({
      where: { id: body.leaveId },
      data: { status: nextStatus },
    });
    await prisma.approvalRequest.updateMany({
      where: { targetEntityId: body.leaveId, type: "LEAVE_REQUEST" },
      data: { status: nextStatus },
    });
    await logAudit(user.id, "UPDATE", "LeaveRequest", updated.id, `${nextStatus} leave request`);
    return NextResponse.json({ leave: updated });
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
        bankAccount: body.bankAccount || null,
      },
    });
    if (body.projectId) {
      await prisma.projectMember.create({
        data: { projectId: body.projectId, userId: created.id, roleInProject: created.designation },
      }).catch(() => null);
    }
    await logAudit(user.id, "CREATE", "User", created.id, `Created employee ${created.name}`);
    return NextResponse.json({ employee: created }, { status: 201 });
  }

  if (body.action === "UPDATE_EMPLOYEE") {
    if (!user.roleDef.isMd && !user.roleDef.permissions.canManageHr) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const updated = await prisma.user.update({
      where: { id: body.id },
      data: {
        name: body.name ?? undefined,
        roleCode: body.roleCode ?? undefined,
        designation: body.designation ?? undefined,
        department: body.department ?? undefined,
        salaryMonthly: body.salaryMonthly !== undefined ? Number(body.salaryMonthly) : undefined,
        status: body.status ?? undefined,
      },
    });
    if (body.projectId) {
      await prisma.projectMember.upsert({
        where: { projectId_userId: { projectId: body.projectId, userId: updated.id } },
        update: { roleInProject: updated.designation },
        create: { projectId: body.projectId, userId: updated.id, roleInProject: updated.designation },
      });
    }
    return NextResponse.json({ employee: updated });
  }

  if (body.action === "PREPARE_PAYROLL") {
    if (!user.roleDef.isMd && !user.roleDef.permissions.canManageHr) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const basicPay = Number(body.basicPay) || 0;
    const allowances = Number(body.allowances) || 0;
    const deductions = Number(body.deductions) || 0;
    const netPay = Math.max(0, basicPay + allowances - deductions);
    const rec = await prisma.payrollRecord.create({
      data: {
        userId: body.userId,
        month: body.month || "December",
        year: Number(body.year) || 2026,
        basicPay,
        allowances,
        deductions,
        netPay,
        status: body.submitToMd ? "PENDING_MD" : "DRAFT",
      },
    });
    if (body.submitToMd) {
      const emp = await prisma.user.findUnique({ where: { id: body.userId }, select: { name: true } });
      await prisma.approvalRequest.create({
        data: {
          refNo: `PAY-${Date.now().toString().slice(-5)}`,
          type: "PAYROLL",
          title: "Payroll Approval",
          subtitle: `${emp?.name || "Employee"} • ${rec.month} ${rec.year}`,
          amount: netPay,
          requestedById: user.id,
          policy: "SINGLE_MD",
          targetEntityId: rec.id,
        },
      });
    }
    return NextResponse.json({ payroll: rec }, { status: 201 });
  }

  if (body.action === "PAY_SALARY") {
    const rec = await prisma.payrollRecord.findUnique({
      where: { id: body.payrollId },
      include: { user: { select: { name: true } } },
    });
    if (!rec) return NextResponse.json({ error: "Payroll record not found." }, { status: 404 });
    const updated = await prisma.payrollRecord.update({
      where: { id: rec.id },
      data: { status: "PAID", paidAt: new Date() },
    });
    const count = await prisma.financialTransaction.count();
    await prisma.financialTransaction.create({
      data: {
        refNo: `SAL-2026-${String(count + 101).padStart(4, "0")}`,
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        type: "EXPENSE",
        category: "Salaries",
        purpose: "Salaries",
        partyType: "EMPLOYEE",
        partyId: rec.userId,
        partyName: rec.user.name,
        paymentMethod: body.paymentMethod || "BANK",
        bankAccountName: body.bankAccountName || "HDFC Bank",
        amount: rec.netPay,
        status: "POSTED",
        isPaid: true,
        remarks: `Salary for ${rec.month} ${rec.year}`,
        createdById: user.id,
      },
    });
    return NextResponse.json({ payroll: updated });
  }

  if (body.action === "CREATE_OFFICE_EXPENSE") {
    const count = await prisma.officeRequest.count();
    const reqNo = `OFC-${String(count + 101).padStart(4, "0")}`;
    const amt = Number(body.expectedPayment ?? body.amount) || 0;
    const desc = String(body.description ?? body.remarks ?? "").trim();
    const item = await prisma.officeRequest.create({
      data: {
        reqNo,
        itemTitle: body.itemTitle,
        category: body.category || "Stationery",
        amount: amt,
        remarks: desc,
        requestedById: user.id,
        status: "PENDING",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      },
    });
    await prisma.approvalRequest.create({
      data: {
        refNo: reqNo,
        type: "OFFICE_EXPENSE",
        title: "Office Expense Request",
        subtitle: `${body.itemTitle} • ₹${amt.toLocaleString("en-IN")}`,
        amount: amt,
        requestedById: user.id,
        policy: "SINGLE_MD",
        targetEntityId: item.id,
        remarks: desc,
      },
    });
    return NextResponse.json({ officeRequest: item }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
