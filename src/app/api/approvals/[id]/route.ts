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
  const approval = await prisma.approvalRequest.findUnique({ where: { id } });
  if (!approval) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const requester = await prisma.user.findUnique({
    where: { id: approval.requestedById },
    select: { id: true, name: true, empCode: true, designation: true, roleCode: true },
  });

  let linkedEntity: unknown = null;
  if (approval.targetEntityId) {
    if (approval.type === "MATERIAL_INDENT") {
      linkedEntity = await prisma.materialIndent.findUnique({
        where: { id: approval.targetEntityId },
        include: { project: { select: { name: true, location: true } } },
      });
    } else if (approval.type === "PURCHASE_ORDER") {
      linkedEntity = await prisma.purchaseOrder.findUnique({
        where: { id: approval.targetEntityId },
        include: { project: { select: { name: true } }, vendor: { select: { name: true, phone: true } } },
      });
    } else if (approval.type === "CONTRACTOR_PAYMENT" || approval.type === "FINANCIAL_TRANSACTION" || approval.type === "EXPENSE_REQUEST") {
      linkedEntity = await prisma.financialTransaction.findUnique({
        where: { id: approval.targetEntityId },
        include: { project: { select: { name: true } } },
      });
    } else if (approval.type === "LEAVE_REQUEST") {
      linkedEntity = await prisma.leaveRequest.findUnique({
        where: { id: approval.targetEntityId },
        include: { user: { select: { name: true, empCode: true } } },
      });
    } else if (approval.type === "PAYROLL") {
      linkedEntity = await prisma.payrollRecord.findUnique({
        where: { id: approval.targetEntityId },
        include: { user: { select: { name: true, empCode: true, designation: true } } },
      });
    } else if (approval.type === "OFFICE_EXPENSE") {
      linkedEntity = await prisma.officeRequest.findUnique({
        where: { id: approval.targetEntityId },
      });
    }
  }

  return NextResponse.json({ approval, requester, linkedEntity });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!user.roleDef.permissions.canApprove && !user.roleDef.isMd) {
    return NextResponse.json({ error: "Forbidden: Only Managing Directors can approve or reject." }, { status: 403 });
  }

  const { id } = await context.params;
  const { action, remarks } = (await req.json()) as {
    action: "APPROVE" | "REJECT" | "REQUEST_MODIFICATION";
    remarks?: string;
  };

  const existing = await prisma.approvalRequest.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Approval request not found." }, { status: 404 });

  const history = JSON.parse(existing.historyJson || "[]") as Array<{
    by: string;
    role: string;
    action: string;
    remarks?: string;
    at: string;
  }>;

  history.push({
    by: user.name,
    role: user.roleDef.name,
    action,
    remarks,
    at: new Date().toISOString(),
  });

  let nextStatus = existing.status;
  let md1Status = existing.md1Status;
  let md2Status = existing.md2Status;

  if (action === "REJECT") {
    nextStatus = "REJECTED";
    if (user.roleCode === "MD_1") md1Status = "REJECTED";
    if (user.roleCode === "MD_2") md2Status = "REJECTED";
  } else if (action === "REQUEST_MODIFICATION") {
    nextStatus = "MODIFICATION_REQUESTED";
  } else if (action === "APPROVE") {
    if (user.roleCode === "MD_1") md1Status = "APPROVED";
    if (user.roleCode === "MD_2") md2Status = "APPROVED";

    if (existing.policy === "DUAL_MD") {
      if (md1Status === "APPROVED" && md2Status === "APPROVED") {
        nextStatus = "APPROVED";
      } else {
        nextStatus = "PENDING"; // awaits second MD
      }
    } else {
      nextStatus = "APPROVED";
    }
  }

  const updated = await prisma.approvalRequest.update({
    where: { id },
    data: {
      status: nextStatus,
      md1Status,
      md2Status,
      remarks: remarks || existing.remarks,
      historyJson: JSON.stringify(history),
    },
  });

  // Sync target entity status when finalized
  if (existing.targetEntityId && (nextStatus === "APPROVED" || nextStatus === "REJECTED")) {
    if (existing.type === "MATERIAL_INDENT") {
      await prisma.materialIndent.updateMany({
        where: { id: existing.targetEntityId },
        data: { status: nextStatus },
      });
    } else if (existing.type === "PURCHASE_ORDER") {
      await prisma.purchaseOrder.updateMany({
        where: { id: existing.targetEntityId },
        data: { status: nextStatus },
      });
    } else if (existing.type === "LEAVE_REQUEST") {
      await prisma.leaveRequest.updateMany({
        where: { id: existing.targetEntityId },
        data: { status: nextStatus, approvedById: user.id },
      });
    } else if (existing.type === "CONTRACTOR_PAYMENT" || existing.type === "FINANCIAL_TRANSACTION" || existing.type === "EXPENSE_REQUEST") {
      const txStatus = nextStatus === "APPROVED" ? "APPROVED" : "REJECTED";
      await prisma.financialTransaction.updateMany({
        where: { id: existing.targetEntityId },
        data: { status: txStatus, approvedById: user.id },
      });
    } else if (existing.type === "PAYROLL") {
      await prisma.payrollRecord.updateMany({
        where: { id: existing.targetEntityId },
        data: { status: nextStatus },
      });
    } else if (existing.type === "OFFICE_EXPENSE") {
      await prisma.officeRequest.updateMany({
        where: { id: existing.targetEntityId },
        data: { status: nextStatus },
      });
    }
  }

  // Synchronize originating employee dashboard with notification
  if (existing.requestedById) {
    await prisma.notification.create({
      data: {
        userId: existing.requestedById,
        title: `${existing.title} ${nextStatus}`,
        message: `${existing.refNo} (${existing.subtitle}) was marked ${nextStatus} by ${user.name}.`,
        link: existing.type === "MATERIAL_INDENT" ? "/procurement/indents" : "/approvals",
      },
    });
  }

  await logAudit(
    user.id,
    action,
    "ApprovalRequest",
    id,
    `${action} on ${existing.refNo} (${nextStatus})`
  );

  return NextResponse.json({ approval: updated });
}
