import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [indents, purchaseOrders, vendors, receipts, materials, deliveries, projects] = await Promise.all([
    prisma.materialIndent.findMany({
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.purchaseOrder.findMany({
      include: { project: { select: { name: true } }, vendor: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vendor.findMany({ orderBy: { name: "asc" } }),
    prisma.materialReceipt.findMany({
      include: { project: { select: { name: true } }, vendor: { select: { name: true } }, po: { select: { poNo: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.materialItem.findMany({ orderBy: { name: "asc" } }),
    prisma.delivery.findMany({
      include: { project: { select: { name: true } }, po: { select: { poNo: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({ select: { id: true, name: true } }),
  ]);

  return NextResponse.json({
    indents,
    purchaseOrders,
    vendors,
    receipts,
    materials,
    deliveries,
    projects,
  });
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

    if (action === "CREATE_INDENT") {
      const {
        projectId,
        materialName,
        quantity,
        unit,
        estimatedAmount,
        requiredDate,
        remarks,
        priority,
        vendorId,
        vendorName,
        vendorPhone,
        isUnregisteredVendor,
        attachmentUrl,
      } = body;
      const count = await prisma.materialIndent.count();
      const refNo = `IND-2026-${String(count + 149).padStart(4, "0")}`;

      const indent = await prisma.materialIndent.create({
        data: {
          refNo,
          projectId,
          requestedById: user.id,
          materialName,
          quantity: Number(quantity) || 1,
          unit: unit || "Units",
          estimatedAmount: Number(estimatedAmount) || 0,
          requiredDate: requiredDate || "Today",
          priority: priority || "NORMAL",
          vendorId: vendorId || null,
          vendorName: vendorName || null,
          vendorPhone: vendorPhone || null,
          isUnregisteredVendor: Boolean(isUnregisteredVendor),
          attachmentUrl: attachmentUrl || null,
          status: "PENDING_MD",
          remarks: remarks || "",
        },
      });

      const proj = await prisma.project.findUnique({ where: { id: projectId } });
      await prisma.approvalRequest.create({
        data: {
          refNo,
          type: "MATERIAL_INDENT",
          title: "Material Indent",
          subtitle: `${refNo} • Project: ${proj?.name || "Site"}`,
          projectId,
          projectName: proj?.name || "",
          amount: Number(estimatedAmount) || 0,
          requestedById: user.id,
          policy: "SINGLE_MD",
          targetEntityId: indent.id,
        },
      });

      await logAudit(user.id, "CREATE", "MaterialIndent", indent.id, `Created indent ${refNo}`);
      return NextResponse.json({ indent }, { status: 201 });
    }

    if (action === "CREATE_PO") {
      const { projectId, vendorId, totalAmount, expectedDelivery, itemsJson, indentId } = body;
      const count = await prisma.purchaseOrder.count();
      const poNo = `PO-2026-${String(count + 146).padStart(4, "0")}`;

      const po = await prisma.purchaseOrder.create({
        data: {
          poNo,
          indentId: indentId || null,
          projectId,
          vendorId,
          createdById: user.id,
          totalAmount: Number(totalAmount) || 0,
          orderDate: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          expectedDelivery: expectedDelivery || "02 Feb 2026",
          status: "PENDING_APPROVAL",
          itemsJson: itemsJson || "[]",
        },
      });

      const proj = await prisma.project.findUnique({ where: { id: projectId } });
      await prisma.approvalRequest.create({
        data: {
          refNo: poNo,
          type: "PURCHASE_ORDER",
          title: "Purchase Order",
          subtitle: `${poNo} • Project: ${proj?.name || "Site"}`,
          projectId,
          projectName: proj?.name || "",
          amount: Number(totalAmount) || 0,
          requestedById: user.id,
          policy: Number(totalAmount) >= 200000 ? "DUAL_MD" : "SINGLE_MD",
          targetEntityId: po.id,
        },
      });

      await logAudit(user.id, "CREATE", "PurchaseOrder", po.id, `Created PO ${poNo}`);
      return NextResponse.json({ po }, { status: 201 });
    }

    if (action === "VERIFY_RECEIPT") {
      // Stock updates ONLY after accepted material receipt is posted!
      const { receiptId, receivedQty, remarks } = body;
      const receipt = await prisma.materialReceipt.findUnique({ where: { id: receiptId } });
      if (!receipt) return NextResponse.json({ error: "Receipt not found." }, { status: 404 });

      const qty = Number(receivedQty);
      const status = qty < receipt.orderedQty ? "DISCREPANCY" : "VERIFIED";

      const updated = await prisma.materialReceipt.update({
        where: { id: receiptId },
        data: {
          receivedQty: qty,
          status,
          remarks: remarks || receipt.remarks,
          verifiedById: user.id,
          verifiedAt: new Date(),
        },
      });

      // Increase stock only upon verification
      const matPrefix = receipt.materialName.split("–")[0].split("(")[0].trim();
      const mat = await prisma.materialItem.findFirst({
        where: { name: { contains: matPrefix } },
      });
      if (mat && qty > 0) {
        await prisma.materialItem.update({
          where: { id: mat.id },
          data: { stockQty: { increment: qty } },
        });
      }

      await logAudit(user.id, "VERIFY", "MaterialReceipt", receiptId, `Verified ${receipt.grnNo} (${qty} ${receipt.unit})`);
      return NextResponse.json({ receipt: updated });
    }

    if (action === "CREATE_VENDOR") {
      const { name, categories, gstin, phone, email, address } = body;
      const count = await prisma.vendor.count();
      const code = `VEN-${String(count + 23).padStart(4, "0")}`;
      const vendor = await prisma.vendor.create({
        data: { code, name, categories: categories || "Materials", gstin, phone, email, address, status: "ACTIVE" },
      });
      await logAudit(user.id, "CREATE", "Vendor", vendor.id, `Added vendor ${vendor.name}`);
      return NextResponse.json({ vendor }, { status: 201 });
    }

    if (action === "UPDATE_VENDOR") {
      const { id, name, categories, gstin, phone, email, address, status } = body;
      const vendor = await prisma.vendor.update({
        where: { id },
        data: { name, categories, gstin, phone, email, address, status },
      });
      await logAudit(user.id, "UPDATE", "Vendor", vendor.id, `Updated vendor ${vendor.name}`);
      return NextResponse.json({ vendor });
    }

    if (action === "DISPATCH_DELIVERY" || action === "CONFIRM_DELIVERY") {
      const { deliveryId, status, vehicleNo, remarks, signatureData, podPhoto } = body;
      const existing = await prisma.delivery.findUnique({ where: { id: deliveryId } });
      if (!existing) return NextResponse.json({ error: "Delivery order not found." }, { status: 404 });

      const nextStatus = action === "CONFIRM_DELIVERY" ? "DELIVERED" : status || "DISPATCHED";
      const updated = await prisma.delivery.update({
        where: { id: deliveryId },
        data: {
          status: nextStatus,
          vehicleNo: vehicleNo || existing.vehicleNo,
          receiverName: remarks || existing.receiverName,
          signatureData: signatureData || existing.signatureData,
          podPhotosJson: podPhoto ? JSON.stringify([podPhoto]) : existing.podPhotosJson,
          deliveredAt: nextStatus === "DELIVERED" ? new Date() : existing.deliveredAt,
        },
      });
      await logAudit(user.id, "UPDATE", "Delivery", deliveryId, `Delivery ${existing.delNo} -> ${nextStatus}`);
      return NextResponse.json({ delivery: updated });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Procurement error:", err);
    return NextResponse.json({ error: "Operation failed." }, { status: 500 });
  }
}
