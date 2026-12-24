import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let contractors = await prisma.contractor.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []);
  const [workOrders, projects, payments] = await Promise.all([
    prisma.contractorWorkOrder.findMany({
      include: { project: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({ select: { id: true, name: true, location: true } }),
    prisma.financialTransaction.findMany({
      where: { partyType: "CONTRACTOR" },
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Seed default contractors from existing work orders if none exist yet
  if (contractors.length === 0) {
    const defaults = [
      {
        code: "CTR-0001",
        name: "Ravi Electricals",
        phone: "+91 98480 44110",
        email: "ravi.electricals@example.com",
        category: "Electrical Works",
        projectId: projects[1]?.id || projects[0]?.id || null,
        agreementStatus: "SIGNED",
        totalContractValue: 360000,
        paidAmount: 240000,
        outstandingBalance: 120000,
      },
      {
        code: "CTR-0002",
        name: "Srinivas Contractors",
        phone: "+91 98480 55220",
        email: "srinivas.civil@example.com",
        category: "Civil Works",
        projectId: projects[0]?.id || null,
        agreementStatus: "SIGNED",
        totalContractValue: 560000,
        paidAmount: 350000,
        outstandingBalance: 210000,
      },
    ];
    for (const d of defaults) {
      await prisma.contractor.create({ data: d }).catch(() => null);
    }
    contractors = await prisma.contractor.findMany({ orderBy: { createdAt: "desc" } });
  }

  return NextResponse.json({ contractors, workOrders, projects, payments });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.roleCode === "MD_2") {
    return NextResponse.json({ error: "Forbidden: MD 2 has view-only access." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "CREATE_CONTRACTOR") {
      const { name, phone, email, category, projectId, agreementStatus, totalContractValue } = body;
      if (!name || !phone) {
        return NextResponse.json({ error: "Contractor name and phone are required." }, { status: 400 });
      }
      const count = await prisma.contractor.count();
      const code = `CTR-${String(count + 1).padStart(4, "0")}`;
      const val = Number(totalContractValue) || 0;
      const contractor = await prisma.contractor.create({
        data: {
          code,
          name,
          phone,
          email: email || null,
          category: category || "Civil Works",
          projectId: projectId || null,
          agreementStatus: agreementStatus || "SIGNED",
          totalContractValue: val,
          paidAmount: 0,
          outstandingBalance: val,
          status: "ACTIVE",
        },
      });
      await logAudit(user.id, "CREATE", "Contractor", contractor.id, `Added contractor ${contractor.name}`);
      return NextResponse.json({ contractor }, { status: 201 });
    }

    if (action === "UPDATE_CONTRACTOR") {
      const { id, name, phone, email, category, projectId, agreementStatus, totalContractValue, status } = body;
      const existing = await prisma.contractor.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ error: "Contractor not found." }, { status: 404 });
      const val = totalContractValue !== undefined ? Number(totalContractValue) : existing.totalContractValue;
      const contractor = await prisma.contractor.update({
        where: { id },
        data: {
          name: name ?? existing.name,
          phone: phone ?? existing.phone,
          email: email ?? existing.email,
          category: category ?? existing.category,
          projectId: projectId ?? existing.projectId,
          agreementStatus: agreementStatus ?? existing.agreementStatus,
          totalContractValue: val,
          outstandingBalance: Math.max(0, val - existing.paidAmount),
          status: status ?? existing.status,
        },
      });
      await logAudit(user.id, "UPDATE", "Contractor", contractor.id, `Updated contractor ${contractor.name}`);
      return NextResponse.json({ contractor });
    }

    if (action === "INITIATE_PAYMENT" || action === "PAYMENT_REQUEST") {
      const { contractorId, contractorName, projectId, amount, remarks, attachmentUrl, isInitialPayment } = body;
      const amt = Number(amount) || 0;
      if (amt <= 0) return NextResponse.json({ error: "Valid amount is required." }, { status: 400 });

      const contractor = contractorId
        ? await prisma.contractor.findUnique({ where: { id: contractorId } })
        : await prisma.contractor.findFirst({ where: { name: contractorName } });

      const count = await prisma.financialTransaction.count();
      const refNo = `PAY-CTR-${String(count + 101).padStart(4, "0")}`;
      const isDirectMd = user.roleCode === "MD_1" && action === "INITIATE_PAYMENT";

      const tx = await prisma.financialTransaction.create({
        data: {
          refNo,
          date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          type: "PAYMENT",
          category: isInitialPayment ? "Contractor Initial Payment" : "Contractor Payment",
          purpose: "Projects",
          partyType: "CONTRACTOR",
          partyId: contractor?.id || null,
          partyName: contractor?.name || contractorName || "Contractor",
          projectId: projectId || contractor?.projectId || null,
          paymentMethod: body.paymentMethod || "BANK",
          bankAccountName: body.bankAccountName || "HDFC Bank • 8421",
          attachmentUrl: attachmentUrl || null,
          amount: amt,
          status: isDirectMd ? "POSTED" : "PENDING_APPROVAL",
          isPaid: isDirectMd,
          remarks: remarks || "",
          createdById: user.id,
          approvedById: isDirectMd ? user.id : null,
        },
      });

      if (isDirectMd && contractor) {
        await prisma.contractor.update({
          where: { id: contractor.id },
          data: {
            paidAmount: { increment: amt },
            outstandingBalance: Math.max(0, contractor.outstandingBalance - amt),
          },
        });
      } else {
        const proj = projectId ? await prisma.project.findUnique({ where: { id: projectId } }) : null;
        await prisma.approvalRequest.create({
          data: {
            refNo,
            type: "CONTRACTOR_PAYMENT",
            title: "Contractor Payment",
            subtitle: `${contractor?.name || contractorName} • ₹${amt.toLocaleString("en-IN")}`,
            projectId: projectId || contractor?.projectId || null,
            projectName: proj?.name || "Project Site",
            amount: amt,
            requestedById: user.id,
            policy: "SINGLE_MD",
            targetEntityId: tx.id,
            remarks: remarks || "",
          },
        });
      }

      await logAudit(user.id, "CREATE", "ContractorPayment", tx.id, `${action} ${refNo} ₹${amt}`);
      return NextResponse.json({ transaction: tx }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Contractors error:", err);
    return NextResponse.json({ error: "Operation failed." }, { status: 500 });
  }
}
