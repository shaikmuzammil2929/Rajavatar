import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isProjectRole = user.roleCode === "PROJECT_HEAD" || user.roleCode === "PROJECT_ENGINEER";
  if (!user.roleDef.isMd && !user.roleDef.permissions.canManageFinance && !isProjectRole) {
    return NextResponse.json({ error: "Forbidden: Finance access restricted." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const typeFilter = searchParams.get("type");
  const categoryFilter = searchParams.get("category");

  const where: Record<string, unknown> = {};
  if (typeFilter && typeFilter !== "ALL") where.type = typeFilter;
  if (categoryFilter && categoryFilter !== "ALL") where.category = categoryFilter;
  if (isProjectRole) {
    where.projectId = { in: user.projectIds };
  }

  const [transactions, accounts, customers, vendors, projects, cashTransfers, loans] = await Promise.all([
    prisma.financialTransaction.findMany({
      where,
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.financialAccount.findMany(),
    prisma.customer.findMany(),
    prisma.vendor.findMany(),
    prisma.project.findMany({
      where: isProjectRole ? { id: { in: user.projectIds } } : undefined,
      select: { id: true, name: true, totalValue: true, spentAmount: true },
    }),
    prisma.employeeCashTransfer.findMany({ include: { employee: { select: { name: true, empCode: true } } } }),
    prisma.loanRecord.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []),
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
    accounts: isProjectRole ? [] : accounts,
    customers,
    vendors,
    projects,
    cashTransfers,
    loans: isProjectRole ? [] : loans,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isProjectRole = user.roleCode === "PROJECT_HEAD" || user.roleCode === "PROJECT_ENGINEER";
  if (user.roleCode === "MD_2" || (!user.roleDef.isMd && !user.roleDef.permissions.canPostTransactions && !isProjectRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "CREATE_ACCOUNT") {
      const { name, subType, accountNumber, balance } = body;
      if (!name) return NextResponse.json({ error: "Account name is required." }, { status: 400 });
      const count = await prisma.financialAccount.count();
      const acc = await prisma.financialAccount.create({
        data: {
          code: `ACC-${String(count + 101).padStart(4, "0")}`,
          name,
          type: subType === "CASH" ? "ASSET" : "BANK",
          subType: subType || "BANK",
          accountNumber: accountNumber || null,
          balance: Number(balance) || 0,
        },
      });
      await logAudit(user.id, "CREATE", "FinancialAccount", acc.id, `Created account ${acc.name}`);
      return NextResponse.json({ account: acc }, { status: 201 });
    }

    if (action === "TRANSFER_FUNDS") {
      const { fromAccountName, toAccountName, employeeId, amount, date, paymentMethod, referenceNo, remarks, attachmentUrl } = body;
      const amt = Number(amount) || 0;
      if (amt <= 0) return NextResponse.json({ error: "Valid transfer amount is required." }, { status: 400 });

      const fromAcc = fromAccountName ? await prisma.financialAccount.findFirst({ where: { name: fromAccountName } }) : null;
      const toAcc = toAccountName ? await prisma.financialAccount.findFirst({ where: { name: toAccountName } }) : null;
      if (fromAcc) {
        await prisma.financialAccount.update({ where: { id: fromAcc.id }, data: { balance: { decrement: amt } } });
      }
      if (toAcc) {
        await prisma.financialAccount.update({ where: { id: toAcc.id }, data: { balance: { increment: amt } } });
      }

      const count = await prisma.financialTransaction.count();
      const refNo = referenceNo || `TRF-2026-${String(count + 101).padStart(4, "0")}`;
      const tx = await prisma.financialTransaction.create({
        data: {
          refNo,
          date: date || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          type: "INTERNAL_TRANSFER",
          category: "Internal Transfer",
          purpose: "Internal Transfer",
          partyType: employeeId ? "EMPLOYEE" : "ACCOUNT",
          partyId: employeeId || null,
          partyName: toAccountName || "Internal Account",
          paymentMethod: paymentMethod || "ONLINE",
          bankAccountName: fromAccountName || "MD Cash Holding",
          toAccountName: toAccountName || "Company Cash",
          attachmentUrl: attachmentUrl || null,
          amount: amt,
          status: "POSTED",
          isPaid: true,
          remarks: remarks || "",
          createdById: user.id,
        },
      });

      if (employeeId) {
        await prisma.employeeCashTransfer.create({
          data: {
            refNo: `${refNo}-EMP`,
            employeeId,
            amount: amt,
            purpose: remarks || "Working funds transfer",
            status: "ACKNOWLEDGED",
            acknowledgedAt: new Date(),
          },
        });
      }

      await logAudit(user.id, "TRANSFER", "FinancialTransaction", tx.id, `Transferred ₹${amt} from ${fromAccountName} to ${toAccountName}`);
      return NextResponse.json({ transaction: tx }, { status: 201 });
    }

    if (action === "HAND_LOAN") {
      const { borrowerName, mobile, amount, paymentMode, sourceAccountName, date, remarks } = body;
      const amt = Number(amount) || 0;
      if (!borrowerName || amt <= 0) return NextResponse.json({ error: "Borrower name and valid amount are required." }, { status: 400 });
      const count = await prisma.loanRecord.count();
      const refNo = `LN-${String(count + 19).padStart(4, "0")}`;
      const loan = await prisma.loanRecord.create({
        data: {
          refNo,
          borrowerName,
          mobile: mobile || "",
          amount: amt,
          repaidAmount: 0,
          outstandingAmount: amt,
          paymentMode: paymentMode || "Online",
          sourceAccountName: sourceAccountName || "HDFC Bank",
          date: date || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          status: "OUTSTANDING",
          remarks: remarks || "",
          createdById: user.id,
        },
      });
      await logAudit(user.id, "CREATE", "LoanRecord", loan.id, `Hand loan ${refNo} ₹${amt} to ${borrowerName}`);
      return NextResponse.json({ loan }, { status: 201 });
    }

    if (action === "LOAN_REPAYMENT") {
      const { loanId, amount } = body;
      const amt = Number(amount) || 0;
      const loan = await prisma.loanRecord.findUnique({ where: { id: loanId } });
      if (!loan || amt <= 0) return NextResponse.json({ error: "Invalid loan repayment." }, { status: 400 });
      const repaid = loan.repaidAmount + amt;
      const outstanding = Math.max(0, loan.amount - repaid);
      const updated = await prisma.loanRecord.update({
        where: { id: loanId },
        data: { repaidAmount: repaid, outstandingAmount: outstanding, status: outstanding === 0 ? "REPAID" : "OUTSTANDING" },
      });
      return NextResponse.json({ loan: updated });
    }

    if (action === "VOUCHER_ACTION") {
      const { id, voucherAction, remarks } = body;
      const statusMap: Record<string, string> = {
        RETURN: "RETURNED",
        RESUBMIT: "PENDING_APPROVAL",
        AUTHENTICATE: "APPROVED",
        POST_ACCOUNTS: "POSTED",
      };
      const nextStatus = statusMap[voucherAction];
      if (!nextStatus) return NextResponse.json({ error: "Invalid voucher action." }, { status: 400 });
      const updated = await prisma.financialTransaction.update({
        where: { id },
        data: {
          status: nextStatus,
          remarks: remarks ?? undefined,
          isPaid: nextStatus === "POSTED" ? true : undefined,
        },
      });
      return NextResponse.json({ transaction: updated });
    }

    const { type, category, purpose, partyType, partyName, projectId, paymentMethod, bankAccountName, toAccountName, attachmentUrl, amount, date, remarks, submitForApproval } = body;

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
        category: category || purpose || "Materials",
        purpose: purpose || null,
        partyType: partyType || "VENDOR",
        partyName: String(partyName),
        projectId: projectId || null,
        paymentMethod: paymentMethod || "BANK",
        bankAccountName: bankAccountName || "Company Cash",
        toAccountName: toAccountName || null,
        attachmentUrl: attachmentUrl || null,
        amount: Number(amount),
        status,
        isPaid,
        remarks: remarks || "",
        createdById: user.id,
      },
    });

    if (!submitForApproval && bankAccountName) {
      const acc = await prisma.financialAccount.findFirst({ where: { name: bankAccountName } });
      if (acc) {
        await prisma.financialAccount.update({
          where: { id: acc.id },
          data: { balance: type === "RECEIPT" ? { increment: Number(amount) } : { decrement: Number(amount) } },
        });
      }
    }

    if (submitForApproval) {
      await prisma.approvalRequest.create({
        data: {
          refNo,
          type: type === "EXPENSE" ? "EXPENSE_REQUEST" : "PAYMENT_APPROVAL",
          title: `${type === "PAYMENT" ? "Payment Request" : "Expense"} Approval`,
          subtitle: `${refNo} • ${partyName}`,
          projectId: projectId || null,
          amount: Number(amount),
          requestedById: user.id,
          policy: Number(amount) >= 200000 ? "DUAL_MD" : "SINGLE_MD",
          targetEntityId: tx.id,
          remarks: remarks || "",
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
