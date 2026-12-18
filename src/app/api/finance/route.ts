import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!user.roleDef.isMd && !user.roleDef.permissions.canManageFinance) {
    return NextResponse.json({ error: "Forbidden: Finance access restricted." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const typeFilter = searchParams.get("type");
  const categoryFilter = searchParams.get("category");

  const where: Record<string, unknown> = {};
  if (typeFilter && typeFilter !== "ALL") where.type = typeFilter;
  if (categoryFilter && categoryFilter !== "ALL") where.category = categoryFilter;

  const [transactions, accounts, customers, vendors, projects, cashTransfers] = await Promise.all([
    prisma.financialTransaction.findMany({
      where,
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.financialAccount.findMany(),
    prisma.customer.findMany(),
    prisma.vendor.findMany(),
    prisma.project.findMany({ select: { id: true, name: true, totalValue: true, spentAmount: true } }),
    prisma.employeeCashTransfer.findMany({ include: { employee: { select: { name: true, empCode: true } } } }),
  ]);

  const totalBudget = projects.reduce((s, p) => s + p.totalValue, 0);
  const totalSpent = transactions
    .filter((t) => (t.type === "EXPENSE" || t.type === "PAYMENT") && t.status !== "REVERSED")
    .reduce((s, t) => s + t.amount, 0);
  const totalReceipts = transactions
    .filter((t) => t.type === "RECEIPT" && t.status !== "REVERSED")
    .reduce((s, t) => s + t.amount, 0);

  const catTotals: Record<string, number> = {};
  for (const t of transactions) {
    if ((t.type === "EXPENSE" || t.type === "PAYMENT") && t.status !== "REVERSED") {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
    }
  }

  return NextResponse.json({
    summary: {
      totalBudget,
      totalSpent,
      availableBalance: Math.max(0, totalBudget - totalSpent),
      totalReceipts,
      receivables: customers.reduce((s, c) => s + c.receivableBalance, 0),
      payables: vendors.reduce((s, v) => s + v.outstandingBalance, 0),
      cashBalance: accounts.filter((a) => a.subType === "CASH").reduce((s, a) => s + a.balance, 0),
      bankBalance: accounts.filter((a) => a.subType === "BANK").reduce((s, a) => s + a.balance, 0),
    },
    expenseByCategory: Object.entries(catTotals).map(([name, value]) => ({
      name,
      value,
      pct: totalSpent > 0 ? Math.round((value / totalSpent) * 100) : 0,
    })),
    transactions,
    accounts,
    customers,
    vendors,
    cashTransfers,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (user.roleCode === "MD_2" || (!user.roleDef.isMd && !user.roleDef.permissions.canPostTransactions)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { type, category, partyType, partyName, projectId, paymentMethod, bankAccountName, amount, date, remarks, submitForApproval } = body;

    if (!amount || Number(amount) <= 0 || !partyName) {
      return NextResponse.json({ error: "Valid amount and party name are required." }, { status: 400 });
    }

    const count = await prisma.financialTransaction.count();
    const prefix = type === "RECEIPT" ? "RCPT" : type === "EXPENSE" ? "EXP" : "PAY";
    const refNo = `${prefix}-2026-${String(count + 101).padStart(4, "0")}`;

    // Payment approval never automatically marks isPaid = true
    const status = submitForApproval ? "PENDING_APPROVAL" : "POSTED";
    const isPaid = submitForApproval ? false : type === "EXPENSE" || type === "RECEIPT";

    const tx = await prisma.financialTransaction.create({
      data: {
        refNo,
        date: date || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        type: type || "EXPENSE",
        category: category || "Materials",
        partyType: partyType || "VENDOR",
        partyName: String(partyName),
        projectId: projectId || null,
        paymentMethod: paymentMethod || "BANK",
        bankAccountName: bankAccountName || "SBI - 12345678901",
        amount: Number(amount),
        status,
        isPaid,
        remarks: remarks || "",
        createdById: user.id,
      },
    });

    if (submitForApproval) {
      await prisma.approvalRequest.create({
        data: {
          refNo,
          type: "PAYMENT_APPROVAL",
          title: `${type === "PAYMENT" ? "Vendor Payment" : "Expense"} Approval`,
          subtitle: `${refNo} • ${partyName}`,
          projectId: projectId || null,
          amount: Number(amount),
          requestedById: user.id,
          policy: Number(amount) >= 200000 ? "DUAL_MD" : "SINGLE_MD",
          targetEntityId: tx.id,
        },
      });
    }

    await logAudit(user.id, "CREATE", "FinancialTransaction", tx.id, `Created ${refNo} (${tx.amount})`);
    return NextResponse.json({ transaction: tx }, { status: 201 });
  } catch (err) {
    console.error("Create transaction error:", err);
    return NextResponse.json({ error: "Failed to record transaction." }, { status: 500 });
  }
}
