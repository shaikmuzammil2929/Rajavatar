import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "summary";
  const format = searchParams.get("format");

  const [projects, transactions, purchaseOrders, employees] = await Promise.all([
    prisma.project.findMany(),
    prisma.financialTransaction.findMany({ where: { status: { not: "REVERSED" } } }),
    prisma.purchaseOrder.findMany({ include: { vendor: { select: { name: true } }, project: { select: { name: true } } } }),
    prisma.user.findMany({ select: { empCode: true, name: true, designation: true, department: true, status: true, salaryMonthly: true } }),
  ]);

  if (format === "csv") {
    let csv = "";
    if (type === "financial") {
      csv = "RefNo,Date,Type,Category,Party,Amount,Status\n" +
        transactions.map((t) => `${t.refNo},${t.date},${t.type},${t.category},"${t.partyName}",${t.amount},${t.status}`).join("\n");
    } else if (type === "procurement") {
      csv = "PONo,OrderDate,Project,Vendor,Amount,Status\n" +
        purchaseOrders.map((p) => `${p.poNo},${p.orderDate},"${p.project.name}","${p.vendor.name}",${p.totalAmount},${p.status}`).join("\n");
    } else {
      csv = "Code,Name,Location,Status,Progress,Value,Spent\n" +
        projects.map((p) => `${p.code},"${p.name}","${p.location}",${p.status},${p.progressPct}%,${p.totalValue},${p.spentAmount}`).join("\n");
    }

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="rajavatar-${type}-report.csv"`,
      },
    });
  }

  return NextResponse.json({
    projects,
    transactions,
    purchaseOrders,
    employees: user.roleDef.isMd || user.roleDef.permissions.canManageHr ? employees : [],
  });
}
