import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, logAudit } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [leads, quotations, siteVisits, campaigns, deliveries, trips, fuelEntries, workOrders, visitors, officeRequests, documents, auditLogs] = await Promise.all([
    prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.quotation.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.siteVisit.findMany(),
    prisma.campaign.findMany(),
    prisma.delivery.findMany({ include: { project: { select: { name: true } }, po: { select: { poNo: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.tripRecord.findMany(),
    prisma.fuelEntry.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.contractorWorkOrder.findMany({ include: { project: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.visitorLog.findMany(),
    prisma.officeRequest.findMany(),
    prisma.documentFile.findMany({
      where: user.roleDef.permissions.canViewConfidentialMd ? {} : { isConfidentialMd: false },
      include: { project: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    user.roleDef.isMd
      ? prisma.auditLog.findMany({ include: { user: { select: { name: true, roleCode: true } } }, orderBy: { createdAt: "desc" }, take: 30 })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({
    leads,
    quotations,
    siteVisits,
    campaigns,
    deliveries,
    trips,
    fuelEntries,
    workOrders,
    visitors,
    officeRequests,
    documents,
    auditLogs,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.action === "CREATE_LEAD") {
    const lead = await prisma.lead.create({
      data: {
        companyOrName: body.companyOrName,
        contactPerson: body.contactPerson,
        phone: body.phone,
        requirement: body.requirement || "Construction Project",
        source: body.source || "WEBSITE",
        temperature: body.temperature || "WARM",
        estimatedValue: Number(body.estimatedValue) || 500000,
        assignedToId: user.id,
      },
    });
    return NextResponse.json({ lead }, { status: 201 });
  }

  if (body.action === "UPDATE_DELIVERY") {
    const updated = await prisma.delivery.update({
      where: { id: body.id },
      data: {
        status: body.status,
        receiverName: body.receiverName ?? undefined,
        receiverDesignation: body.receiverDesignation ?? undefined,
        signatureData: body.signatureData ?? undefined,
        deliveredAt: body.status === "DELIVERED" ? new Date() : undefined,
      },
    });
    await logAudit(user.id, "UPDATE", "Delivery", body.id, `Delivery ${updated.delNo} -> ${updated.status}`);
    return NextResponse.json({ delivery: updated });
  }

  if (body.action === "ADD_FUEL_ENTRY") {
    const entry = await prisma.fuelEntry.create({
      data: {
        driverId: user.id,
        vehicleNo: body.vehicleNo || "TS 09 AB 1234",
        date: body.date || "29 Jan 2026",
        fuelType: body.fuelType || "Diesel",
        litres: Number(body.litres),
        amount: Number(body.amount),
        station: body.station || "Indian Oil",
        odometerKm: Number(body.odometerKm) || 58500,
      },
    });
    return NextResponse.json({ fuelEntry: entry }, { status: 201 });
  }

  if (body.action === "ADD_VISITOR") {
    const visitor = await prisma.visitorLog.create({
      data: {
        name: body.name,
        company: body.company,
        purpose: body.purpose || "Meeting",
        hostName: body.hostName || "Office",
        checkInTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: "CHECKED_IN",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      },
    });
    return NextResponse.json({ visitor }, { status: 201 });
  }

  if (body.action === "ADD_OFFICE_REQUEST") {
    const count = await prisma.officeRequest.count();
    const reqNo = `REQ-2026-${String(count + 42).padStart(3, "0")}`;
    const item = await prisma.officeRequest.create({
      data: {
        reqNo,
        itemTitle: body.itemTitle,
        requestedById: user.id,
        status: "PENDING",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      },
    });
    return NextResponse.json({ officeRequest: item }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
