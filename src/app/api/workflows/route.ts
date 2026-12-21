import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.roleCode === "MD_2") {
      return NextResponse.json(
        { error: "Forbidden: Managing Director 2 has read-only access." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { screenTitle, role, fields, actionLabel } = body as {
      screenTitle: string;
      role: string;
      fields: Record<string, string>;
      actionLabel: string;
    };

    const refNo = `WF-${Date.now().toString(36).toUpperCase()}`;
    const amountRaw = Object.entries(fields || {}).find(([k]) =>
      /amount|value|cost|pay/i.test(k)
    )?.[1];
    const numericAmount = Number(String(amountRaw || "0").replace(/[^0-9.]/g, "")) || 0;
    const summaryText = Object.entries(fields || {})
      .filter(([, v]) => v && v.trim())
      .map(([k, v]) => `${k}: ${v}`)
      .slice(0, 4)
      .join(" • ");

    const lowerTitle = (screenTitle || "").toLowerCase();
    const lowerAction = (actionLabel || "").toLowerCase();

    // 1. Direct Expense / Office Expense / Payment / Voucher / Receipt / Advance / Loan / Transfer
    if (
      lowerTitle.includes("expense") ||
      lowerTitle.includes("payment") ||
      lowerTitle.includes("receipt") ||
      lowerTitle.includes("transfer") ||
      lowerTitle.includes("advance") ||
      lowerTitle.includes("loan") ||
      lowerTitle.includes("voucher")
    ) {
      const txType = lowerTitle.includes("receipt")
        ? "RECEIPT"
        : lowerTitle.includes("transfer")
        ? "TRANSFER"
        : lowerTitle.includes("advance")
        ? "ADVANCE"
        : lowerTitle.includes("loan")
        ? "LOAN"
        : lowerTitle.includes("payment")
        ? "PAYMENT"
        : "EXPENSE";

      const party =
        fields["Vendor"] ||
        fields["Recipient"] ||
        fields["Person name"] ||
        fields["Client / Flat"] ||
        fields["Employee"] ||
        fields["Contractor"] ||
        user.name;

      const tx = await prisma.financialTransaction.create({
        data: {
          refNo,
          date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          type: txType,
          category: fields["Purpose"] || fields["Expense category"] || screenTitle,
          partyType: txType === "RECEIPT" ? "CUSTOMER" : txType === "TRANSFER" || txType === "ADVANCE" ? "EMPLOYEE" : "VENDOR",
          partyName: party,
          paymentMethod: /cash/i.test(actionLabel + " " + (fields["Payment mode"] || "")) ? "CASH" : "BANK",
          amount: numericAmount || 1000,
          status: lowerAction.includes("submit") || lowerAction.includes("request") ? "PENDING_APPROVAL" : "POSTED",
          isPaid: lowerAction.includes("confirm") || lowerAction.includes("record") || lowerAction.includes("cash"),
          remarks: summaryText || screenTitle,
          createdById: user.id,
        },
      });

      if (txType === "TRANSFER") {
        await prisma.employeeCashTransfer.create({
          data: {
            refNo,
            employeeId: user.id,
            amount: numericAmount || 50000,
            purpose: summaryText || "Internal Fund Transfer",
            status: "APPROVED",
          },
        });
      }

      if (lowerAction.includes("submit") || lowerAction.includes("request") || lowerTitle.includes("office expense")) {
        await prisma.approvalRequest.create({
          data: {
            refNo,
            type: txType === "PAYMENT" ? "PAYMENT_APPROVAL" : "EXPENSE_SETTLEMENT",
            title: screenTitle,
            subtitle: summaryText || `${user.name} (${role})`,
            amount: numericAmount,
            requestedById: user.id,
            policy: "SINGLE_MD",
            targetEntityId: tx.id,
          },
        });
      }

      await logAudit(user.id, actionLabel.toUpperCase(), "Workflow", tx.id, `${screenTitle}: ${summaryText}`);
      return NextResponse.json({
        ok: true,
        refNo,
        message: `${screenTitle} (${refNo}) saved and routed successfully.`,
      });
    }

    // 2. Material Indent / Unregistered Vendor / Vendor Confirmation / Dispatch / Receipt Verification
    if (
      lowerTitle.includes("indent") ||
      lowerTitle.includes("vendor") ||
      lowerTitle.includes("dispatch") ||
      lowerTitle.includes("receipt")
    ) {
      const firstProject = await prisma.project.findFirst();
      if (lowerTitle.includes("indent") && firstProject) {
        const indent = await prisma.materialIndent.create({
          data: {
            refNo,
            projectId: firstProject.id,
            requestedById: user.id,
            materialName: fields["Material / Item"] || fields["Material / Quantity"] || "Construction Material",
            quantity: 100,
            unit: "Units",
            estimatedAmount: numericAmount || 42500,
            requiredDate: fields["Priority / Required date"] || "Today",
            status: "PENDING_MD",
            remarks: summaryText,
          },
        });
        await prisma.approvalRequest.create({
          data: {
            refNo,
            type: "MATERIAL_INDENT",
            title: "Material Indent",
            subtitle: `${refNo} • ${summaryText || firstProject.name}`,
            projectId: firstProject.id,
            projectName: firstProject.name,
            amount: numericAmount || 42500,
            requestedById: user.id,
            policy: "SINGLE_MD",
            targetEntityId: indent.id,
          },
        });
      }

      await logAudit(user.id, actionLabel.toUpperCase(), "ProcurementWorkflow", refNo, `${screenTitle}: ${summaryText}`);
      return NextResponse.json({
        ok: true,
        refNo,
        message: `${screenTitle} (${refNo}) updated successfully.`,
      });
    }

    // 3. Generic Workflow / Task / Project / HR / Bank Reconciliation action
    await logAudit(user.id, actionLabel.toUpperCase(), "ScreenWorkflow", refNo, `${screenTitle}: ${summaryText}`);
    return NextResponse.json({
      ok: true,
      refNo,
      message: `${actionLabel} completed for ${screenTitle} (${refNo}).`,
    });
  } catch (err) {
    console.error("Workflow API error:", err);
    return NextResponse.json({ error: "Workflow action failed." }, { status: 500 });
  }
}
