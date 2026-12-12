import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projectWhere = user.roleDef.isMd
      ? {}
      : { id: { in: user.projectIds } };

  const [
    projects,
    pendingApprovals,
    transactions,
    accounts,
    customers,
    vendors,
    employees,
    tasks,
    indents,
    purchaseOrders,
    deliveries,
    receipts,
    leads,
    quotations,
    siteVisits,
    campaigns,
    trips,
    workOrders,
    visitors,
    officeRequests,
    attendance,
    leaves,
    notifications,
  ] = await Promise.all([
    prisma.project.findMany({ where: projectWhere }),
    prisma.approvalRequest.findMany({ where: { status: "PENDING" } }),
    prisma.financialTransaction.findMany({ where: { status: { not: "REVERSED" } }, orderBy: { createdAt: "desc" } }),
    prisma.financialAccount.findMany(),
    prisma.customer.findMany(),
    prisma.vendor.findMany(),
    prisma.user.findMany({ select: { id: true, status: true, roleCode: true, name: true, empCode: true, designation: true } }),
    prisma.task.findMany({
      where: user.roleDef.isMd ? {} : { OR: [{ assignedToId: user.id }, { projectId: { in: user.projectIds } }] },
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.materialIndent.findMany({ include: { project: { select: { name: true } } } }),
    prisma.purchaseOrder.findMany({ include: { vendor: { select: { name: true } }, project: { select: { name: true } } } }),
    prisma.delivery.findMany({ include: { project: { select: { name: true } } } }),
    prisma.materialReceipt.findMany({ include: { project: { select: { name: true } }, vendor: { select: { name: true } } } }),
    prisma.lead.findMany(),
    prisma.quotation.findMany(),
    prisma.siteVisit.findMany(),
    prisma.campaign.findMany(),
    prisma.tripRecord.findMany(),
    prisma.contractorWorkOrder.findMany({ include: { project: { select: { name: true } } } }),
    prisma.visitorLog.findMany(),
    prisma.officeRequest.findMany(),
    prisma.attendanceRecord.findMany({ where: { userId: user.id } }),
    prisma.leaveRequest.findMany({ include: { user: { select: { name: true, empCode: true, designation: true } } } }),
    prisma.notification.findMany({ where: { userId: user.id, isRead: false } }),
  ]);

  const totalProjectValue = projects.reduce((s, p) => s + p.totalValue, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spentAmount, 0);
  const monthSpend = transactions
    .filter((t) => t.type === "EXPENSE" || t.type === "PAYMENT")
    .reduce((s, t) => s + t.amount, 0);
  const receivables = customers.reduce((s, c) => s + c.receivableBalance, 0);
  const payables = vendors.reduce((s, v) => s + v.outstandingBalance, 0);
  const cashBalance = accounts.filter((a) => a.subType === "CASH").reduce((s, a) => s + a.balance, 0);
  const bankBalance = accounts.filter((a) => a.subType === "BANK").reduce((s, a) => s + a.balance, 0);

  const onTrackCount = projects.filter((p) => p.health === "ON_TRACK").length;
  const delayedCount = projects.filter((p) => p.health === "DELAYED").length;
  const atRiskCount = projects.filter((p) => p.health === "AT_RISK").length;
  const avgProgress = projects.length
    ? Math.round(projects.reduce((s, p) => s + p.progressPct, 0) / projects.length)
    : 0;

  return NextResponse.json({
    user,
    unreadNotifications: notifications.length,
    notifications,
    mdSummary: {
      totalProjects: projects.length,
      ongoingProjects: projects.filter((p) => p.status === "ONGOING").length,
      completedProjects: projects.filter((p) => p.status === "COMPLETED").length,
      onHoldProjects: projects.filter((p) => p.status === "ON_HOLD").length,
      pendingApprovals: pendingApprovals.length,
      totalProjectValue,
      totalSpent,
      monthSpend,
      receivables,
      payables,
      cashBalance,
      bankBalance,
      totalEmployees: employees.length,
      activeEmployees: employees.filter((e) => e.status === "ACTIVE").length,
      onLeaveEmployees: employees.filter((e) => e.status === "ON_LEAVE").length,
      avgProgress,
      healthBreakdown: [
        { name: "On Track", value: onTrackCount, pct: projects.length ? Math.round((onTrackCount / projects.length) * 100) : 0, color: "#16A34A" },
        { name: "Delayed", value: delayedCount, pct: projects.length ? Math.round((delayedCount / projects.length) * 100) : 0, color: "#FF8500" },
        { name: "At Risk", value: atRiskCount, pct: projects.length ? Math.round((atRiskCount / projects.length) * 100) : 0, color: "#EF4444" },
      ],
    },
    projects,
    tasks,
    indents,
    purchaseOrders,
    deliveries,
    receipts,
    leads,
    quotations,
    siteVisits,
    campaigns,
    trips,
    workOrders,
    visitors,
    officeRequests,
    attendance,
    leaves,
    vendors,
    customers,
    recentTransactions: transactions.slice(0, 6),
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    const detail = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Dashboard error: ${detail}` }, { status: 500 });
  }
}
