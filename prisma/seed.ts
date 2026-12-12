import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ROLES } from "../src/lib/roles";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Rajavatar Business 360 database...");

  // 1. Seed 16 Roles
  for (const r of ROLES) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: {
        name: r.name,
        shortTitle: r.shortTitle,
        description: r.subtitle,
        iconName: r.bottomNav[0]?.icon || "Shield",
        defaultRoute: r.defaultRoute,
        isMd: r.isMd,
        permissionsJson: JSON.stringify(r.permissions),
      },
      create: {
        code: r.code,
        name: r.name,
        shortTitle: r.shortTitle,
        description: r.subtitle,
        iconName: r.bottomNav[0]?.icon || "Shield",
        defaultRoute: r.defaultRoute,
        isMd: r.isMd,
        permissionsJson: JSON.stringify(r.permissions),
      },
    });
  }

  const passwordHash = await bcrypt.hash("Password@123", 10);

  // 2. Seed 16 Role Users
  const usersSeed = [
    { empCode: "RC-0001", name: "Rajeshwar Rao", username: "md1", email: "md1@rajavatar.com", mobile: "9849000001", roleCode: "MD_1", designation: "Managing Director 1", department: "Executive", salaryMonthly: 250000 },
    { empCode: "RC-0002", name: "Vikramaditya Reddy", username: "md2", email: "md2@rajavatar.com", mobile: "9849000002", roleCode: "MD_2", designation: "Managing Director 2", department: "Executive", salaryMonthly: 250000 },
    { empCode: "RC-1003", name: "Venkatesh R", username: "accounts_mgr", email: "accounts.mgr@rajavatar.com", mobile: "9849000003", roleCode: "ACCOUNTS_MANAGER", designation: "Accounts Manager", department: "Finance", salaryMonthly: 85000 },
    { empCode: "RC-1006", name: "Karthik Sharma", username: "accountant", email: "accountant@rajavatar.com", mobile: "9849000004", roleCode: "ACCOUNTANT", designation: "Senior Accountant", department: "Finance", salaryMonthly: 48000 },
    { empCode: "RC-1007", name: "Praveen Kumar", username: "project_head", email: "project.head@rajavatar.com", mobile: "9849000005", roleCode: "PROJECT_HEAD", designation: "Project Head", department: "Projects", salaryMonthly: 95000 },
    { empCode: "RC-1001", name: "Ramesh Kumar", username: "project_eng", email: "project.eng@rajavatar.com", mobile: "9849000006", roleCode: "PROJECT_ENGINEER", designation: "Project Engineer", department: "Engineering", salaryMonthly: 55000 },
    { empCode: "RC-1002", name: "Suresh Kumar", username: "site_sup", email: "site.sup@rajavatar.com", mobile: "9849000007", roleCode: "SITE_SUPERVISOR", designation: "Site Supervisor", department: "Site Operations", salaryMonthly: 34000 },
    { empCode: "RC-1004", name: "Anitha Devi", username: "procurement", email: "procurement@rajavatar.com", mobile: "9849000008", roleCode: "PROCUREMENT_EXEC", designation: "Procurement Executive", department: "Procurement", salaryMonthly: 46000 },
    { empCode: "RC-1005", name: "Suresh Babu", username: "delivery", email: "delivery@rajavatar.com", mobile: "9849000009", roleCode: "DELIVERY_EXEC", designation: "Delivery Executive", department: "Logistics", salaryMonthly: 28000 },
    { empCode: "RC-1008", name: "Priya Nair", username: "hr_admin", email: "hr@rajavatar.com", mobile: "9849000010", roleCode: "HR_ADMIN", designation: "HR Administrator", department: "Human Resources", salaryMonthly: 52000 },
    { empCode: "RC-1009", name: "Arjun Verma", username: "sales", email: "sales@rajavatar.com", mobile: "9849000011", roleCode: "SALES_EXEC", designation: "Sales Executive", department: "Sales", salaryMonthly: 42000 },
    { empCode: "RC-1010", name: "Sneha Kapoor", username: "marketing", email: "marketing@rajavatar.com", mobile: "9849000012", roleCode: "MARKETING_EXEC", designation: "Marketing Executive", department: "Marketing", salaryMonthly: 40000 },
    { empCode: "RC-1011", name: "Mahesh Goud", username: "office_asst", email: "office@rajavatar.com", mobile: "9849000013", roleCode: "OFFICE_ASSISTANT", designation: "Office Assistant", department: "Admin", salaryMonthly: 22000 },
    { empCode: "RC-1012", name: "Nagaraju K", username: "driver", email: "driver@rajavatar.com", mobile: "9849000014", roleCode: "DRIVER", designation: "Driver", department: "Fleet", salaryMonthly: 20000 },
    { empCode: "RC-1013", name: "Srikanth Reddy", username: "contractor", email: "contractor@rajavatar.com", mobile: "9849000015", roleCode: "CONTRACTOR", designation: "Civil Contractor", department: "Contractors", salaryMonthly: 0 },
    { empCode: "RC-0145", name: "Ramesh Yadav", username: "employee", email: "employee@rajavatar.com", mobile: "9849000016", roleCode: "GENERAL_EMPLOYEE", designation: "General Employee", department: "Site Operations", salaryMonthly: 18500 },
  ];

  const userMap: Record<string, string> = {};
  for (const u of usersSeed) {
    const rec = await prisma.user.upsert({
      where: { username: u.username },
      update: { ...u, passwordHash },
      create: { ...u, passwordHash, bankAccount: `SBI-${u.empCode.replace("-", "")}8901` },
    });
    userMap[u.username] = rec.id;
  }

  // 3. Seed Projects
  const projectsSeed = [
    {
      code: "PRJ-001",
      name: "Sindhuja Towers",
      location: "Hyderabad",
      status: "ONGOING",
      health: "ON_TRACK",
      progressPct: 78,
      totalValue: 125000000,
      spentAmount: 97500000,
      startDate: "01 Aug 2025",
      targetDate: "31 Jul 2026",
      imageUrl: "/images/project-1.svg",
      description: "12-floor premium residential & commercial tower in Hyderabad with 2 basement levels.",
    },
    {
      code: "PRJ-002",
      name: "Amma Venture",
      location: "Gachibowli",
      status: "ONGOING",
      health: "ON_TRACK",
      progressPct: 62,
      totalValue: 84000000,
      spentAmount: 52080000,
      startDate: "15 Sep 2025",
      targetDate: "30 Sep 2026",
      imageUrl: "/images/project-2.svg",
      description: "Gated community residential blocks with clubhouse and landscaped amenities.",
    },
    {
      code: "PRJ-003",
      name: "Dhanashree Enclave",
      location: "Kompally",
      status: "COMPLETED",
      health: "ON_TRACK",
      progressPct: 100,
      totalValue: 68000000,
      spentAmount: 64500000,
      startDate: "10 Jan 2025",
      targetDate: "15 Jan 2026",
      imageUrl: "/images/project-3.svg",
      description: "Completed luxury apartment enclave with handover in progress.",
    },
    {
      code: "PRJ-004",
      name: "Rajavatar Heights",
      location: "Miyapur",
      status: "ON_HOLD",
      health: "DELAYED",
      progressPct: 40,
      totalValue: 142000000,
      spentAmount: 56800000,
      startDate: "01 Nov 2025",
      targetDate: "31 Dec 2026",
      imageUrl: "/images/project-4.svg",
      description: "High-rise mixed-use development awaiting municipal utility clearance.",
    },
    {
      code: "PRJ-005",
      name: "ABC Tower Project",
      location: "Madhapur",
      status: "ONGOING",
      health: "ON_TRACK",
      progressPct: 75,
      totalValue: 105000000,
      spentAmount: 78750000,
      startDate: "01 Jul 2025",
      targetDate: "30 Jun 2026",
      imageUrl: "/images/project-1.svg",
      description: "Commercial IT office tower with modern glass facade.",
    },
    {
      code: "PRJ-006",
      name: "Green Valley Villas",
      location: "Kondapur",
      status: "ONGOING",
      health: "AT_RISK",
      progressPct: 60,
      totalValue: 96000000,
      spentAmount: 57600000,
      startDate: "01 Oct 2025",
      targetDate: "31 Oct 2026",
      imageUrl: "/images/project-2.svg",
      description: "24 luxury triplex villas with solar infrastructure.",
    },
  ];

  const projectMap: Record<string, string> = {};
  for (const p of projectsSeed) {
    const rec = await prisma.project.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
    projectMap[p.code] = rec.id;
  }

  // Assign project members
  const allProjectIds = Object.values(projectMap);
  for (const u of Object.values(userMap)) {
    for (const pid of allProjectIds) {
      await prisma.projectMember.upsert({
        where: { projectId_userId: { projectId: pid, userId: u } },
        update: {},
        create: { projectId: pid, userId: u, roleInProject: "MEMBER" },
      });
    }
  }

  // Project Units (Hierarchy)
  const unitCount = await prisma.projectUnit.count();
  if (unitCount === 0) {
    await prisma.projectUnit.createMany({
      data: [
        { projectId: projectMap["PRJ-001"], blockName: "Block A", floorName: "5th Floor", unitName: "Flat 501", workCategory: "Carpenter Work", progressPct: 60, status: "IN_PROGRESS" },
        { projectId: projectMap["PRJ-001"], blockName: "Block A", floorName: "4th Floor", unitName: "Flat 402", workCategory: "Tile Fixing", progressPct: 80, status: "IN_PROGRESS" },
        { projectId: projectMap["PRJ-001"], blockName: "Block A", floorName: "Foundation", unitName: "All", workCategory: "Foundation Work", progressPct: 100, status: "COMPLETED" },
        { projectId: projectMap["PRJ-001"], blockName: "Block A", floorName: "Structure", unitName: "All", workCategory: "Structure (RCC)", progressPct: 100, status: "COMPLETED" },
        { projectId: projectMap["PRJ-001"], blockName: "Block A", floorName: "3rd Floor", unitName: "Flat 301", workCategory: "Plumbing", progressPct: 60, status: "IN_PROGRESS" },
        { projectId: projectMap["PRJ-001"], blockName: "Block A", floorName: "2nd Floor", unitName: "Common Area", workCategory: "Electrical", progressPct: 55, status: "IN_PROGRESS" },
      ],
    });
  }

  // 4. Tasks
  const taskCount = await prisma.task.count();
  if (taskCount === 0) {
    await prisma.task.createMany({
      data: [
        {
          title: "Carpenter Work – Flats 501, 402, 301",
          description: "Complete carpenter work as per approved drawings.",
          projectId: projectMap["PRJ-001"],
          blockInfo: "Block A – 501, 402, 301",
          assignedToId: userMap["site_sup"],
          assignedById: userMap["project_head"],
          status: "IN_PROGRESS",
          priority: "HIGH",
          progressPct: 60,
          startDate: "27 Jan 2026",
          dueDate: "Today, 5:00 PM",
        },
        {
          title: "Tile Fixing – Flat 402",
          description: "Lay vitrified tiles in living and master bedroom.",
          projectId: projectMap["PRJ-001"],
          blockInfo: "Block A – Flat 402",
          assignedToId: userMap["site_sup"],
          assignedById: userMap["project_head"],
          status: "PENDING",
          priority: "MEDIUM",
          progressPct: 20,
          startDate: "28 Jan 2026",
          dueDate: "31 Jan 2026",
        },
        {
          title: "Painting – 4th & 5th Floor",
          description: "Primer and first coat interior emulsion.",
          projectId: projectMap["PRJ-002"],
          blockInfo: "Block B",
          assignedToId: userMap["site_sup"],
          assignedById: userMap["project_head"],
          status: "PENDING",
          priority: "MEDIUM",
          progressPct: 0,
          startDate: "29 Jan 2026",
          dueDate: "31 Jan 2026",
        },
        {
          title: "Complete slab casting – 5th Floor",
          description: "Verify reinforcement and pour M25 concrete.",
          projectId: projectMap["PRJ-005"],
          blockInfo: "Tower A – 5th Floor",
          assignedToId: userMap["project_eng"],
          assignedById: userMap["project_head"],
          status: "IN_PROGRESS",
          priority: "HIGH",
          progressPct: 80,
          startDate: "15 Jan 2026",
          dueDate: "20 Jan 2026",
        },
        {
          title: "Site safety inspection",
          description: "Conduct weekly PPE and scaffolding safety audit.",
          projectId: projectMap["PRJ-005"],
          blockInfo: "All Blocks",
          assignedToId: userMap["project_eng"],
          assignedById: userMap["project_head"],
          status: "COMPLETED",
          priority: "MEDIUM",
          progressPct: 100,
          startDate: "16 Jan 2026",
          dueDate: "18 Jan 2026",
        },
        {
          title: "Brick Work – Block A",
          description: "External 9-inch masonry wall construction.",
          projectId: projectMap["PRJ-001"],
          blockInfo: "Site A – Office Block",
          assignedToId: userMap["employee"],
          assignedById: userMap["site_sup"],
          status: "IN_PROGRESS",
          priority: "HIGH",
          progressPct: 65,
          startDate: "18 Jan 2026",
          dueDate: "20 Jan 2026",
        },
        {
          title: "Receive and sort incoming documents",
          description: "Log all couriered vendor invoices and drawings.",
          projectId: projectMap["PRJ-001"],
          blockInfo: "Central Office",
          assignedToId: userMap["office_asst"],
          assignedById: userMap["accounts_mgr"],
          status: "PENDING",
          priority: "MEDIUM",
          progressPct: 0,
          startDate: "20 Jan 2026",
          dueDate: "10:00 AM",
        },
        {
          title: "Reconcile SBI Bank Statement (Jan)",
          description: "Match UTR entries against vendor payment vouchers.",
          projectId: projectMap["PRJ-001"],
          blockInfo: "Accounts Dept",
          assignedToId: userMap["accountant"],
          assignedById: userMap["accounts_mgr"],
          status: "IN_PROGRESS",
          priority: "HIGH",
          progressPct: 50,
          startDate: "25 Jan 2026",
          dueDate: "31 Jan 2026",
        },
      ],
    });
  }

  // 5. Site Updates
  const suCount = await prisma.siteUpdate.count();
  if (suCount === 0) {
    await prisma.siteUpdate.createMany({
      data: [
        { projectId: projectMap["PRJ-001"], userId: userMap["site_sup"], title: "Block A – 5th Floor", description: "Carpenter work in progress", category: "UPDATE", blockInfo: "Block A" },
        { projectId: projectMap["PRJ-001"], userId: userMap["site_sup"], title: "Flat 501 – False Ceiling", description: "Material installed, finishing pending", category: "PHOTO", blockInfo: "Flat 501" },
        { projectId: projectMap["PRJ-001"], userId: userMap["site_sup"], title: "Block A – Site Cleaning", description: "Debris removal completed", category: "UPDATE", blockInfo: "Block A" },
      ],
    });
  }

  // 6. Vendors
  const vendorsSeed = [
    { code: "VEN-0018", name: "Sri Sai Materials", categories: "Cement, Steel, Sand", gstin: "36ABCDE1234F1Z5", phone: "+91 98491 11223", email: "sales@srisaimaterials.in", status: "ACTIVE", openingBalance: 0, totalPurchases: 1250000, totalPayments: 650000, outstandingBalance: 600000 },
    { code: "VEN-0019", name: "Venkatesh Traders", categories: "Bricks, Blocks, Tiles", gstin: "36FGHIJ5678K1Z2", phone: "+91 98492 22334", email: "orders@venkateshtraders.in", status: "ACTIVE", openingBalance: 0, totalPurchases: 840000, totalPayments: 520000, outstandingBalance: 320000 },
    { code: "VEN-0020", name: "ABC Suppliers", categories: "Electrical, Plumbing", gstin: "36KLMNO9012P1Z8", phone: "+91 98493 33445", email: "info@abcsuppliers.in", status: "ACTIVE", openingBalance: 0, totalPurchases: 980000, totalPayments: 300000, outstandingBalance: 680000 },
    { code: "VEN-0021", name: "Shree Cement Ltd.", categories: "Cement, RMC", gstin: "36PQRST3456U1Z1", phone: "+91 98494 44556", email: "dispatch@shreecement.in", status: "ACTIVE", openingBalance: 0, totalPurchases: 620000, totalPayments: 200000, outstandingBalance: 420000 },
    { code: "VEN-0022", name: "Om Steel Corporation", categories: "Steel, TMT Bars", gstin: "36UVWXY7890Z1Z4", phone: "+91 98495 55667", email: "billing@omsteel.in", status: "ACTIVE", openingBalance: 0, totalPurchases: 1120000, totalPayments: 800000, outstandingBalance: 320000 },
  ];

  const vendorMap: Record<string, string> = {};
  for (const v of vendorsSeed) {
    const rec = await prisma.vendor.upsert({ where: { code: v.code }, update: v, create: v });
    vendorMap[v.code] = rec.id;
  }

  // 7. Material Stock
  const materialsSeed = [
    { code: "MAT-001", name: "Cement (50 kg)", unit: "Bags", category: "Materials", stockQty: 1250, reorderLevel: 300, unitRate: 380 },
    { code: "MAT-002", name: "Steel (TMT)", unit: "MT", category: "Materials", stockQty: 8.5, reorderLevel: 3, unitRate: 85000 },
    { code: "MAT-003", name: "Bricks", unit: "Nos", category: "Materials", stockQty: 12000, reorderLevel: 4000, unitRate: 9 },
    { code: "MAT-004", name: "Sand", unit: "Cum", category: "Materials", stockQty: 35, reorderLevel: 40, unitRate: 1600 },
    { code: "MAT-005", name: "Aggregate", unit: "Cum", category: "Materials", stockQty: 42, reorderLevel: 20, unitRate: 1450 },
    { code: "MAT-006", name: "Plywood (19mm)", unit: "Sheets", category: "Carpentry", stockQty: 85, reorderLevel: 25, unitRate: 1850 },
    { code: "MAT-007", name: "Vitrified Tiles", unit: "Sq.ft", category: "Finishing", stockQty: 2400, reorderLevel: 500, unitRate: 65 },
  ];
  for (const m of materialsSeed) {
    await prisma.materialItem.upsert({ where: { code: m.code }, update: m, create: m });
  }

  // 8. Indents, POs, Deliveries, Material Receipts
  const indent1 = await prisma.materialIndent.upsert({
    where: { refNo: "IND-2026-0148" },
    update: {},
    create: {
      refNo: "IND-2026-0148",
      projectId: projectMap["PRJ-001"],
      requestedById: userMap["site_sup"],
      materialName: "Cement – 200 Bags",
      quantity: 200,
      unit: "Bags",
      estimatedAmount: 124500,
      requiredDate: "28 Jan 2026",
      status: "PENDING_MD",
      remarks: "Urgent requirement for Block A 5th floor slab",
    },
  });

  await prisma.materialIndent.upsert({
    where: { refNo: "IND-2026-0147" },
    update: {},
    create: {
      refNo: "IND-2026-0147",
      projectId: projectMap["PRJ-006"],
      requestedById: userMap["project_eng"],
      materialName: "Steel (TMT) – 8 MT",
      quantity: 8,
      unit: "MT",
      estimatedAmount: 680000,
      requiredDate: "25 Jan 2026",
      status: "APPROVED",
      remarks: "Approved for column reinforcement",
    },
  });

  const po1 = await prisma.purchaseOrder.upsert({
    where: { poNo: "PO-2026-0145" },
    update: {},
    create: {
      poNo: "PO-2026-0145",
      indentId: indent1.id,
      projectId: projectMap["PRJ-005"],
      vendorId: vendorMap["VEN-0018"],
      createdById: userMap["procurement"],
      totalAmount: 1250000,
      orderDate: "19 Jan 2026",
      expectedDelivery: "22 Jan 2026",
      status: "APPROVED",
      itemsJson: JSON.stringify([
        { item: "Steel (TMT)", qty: "8.00 MT", rate: 85000, amount: 680000 },
        { item: "Cement", qty: "200 Bags", rate: 380, amount: 76000 },
        { item: "Sand", qty: "40 Cum", rate: 1600, amount: 64000 },
      ]),
    },
  });

  const po2 = await prisma.purchaseOrder.upsert({
    where: { poNo: "PO-2026-0142" },
    update: {},
    create: {
      poNo: "PO-2026-0142",
      projectId: projectMap["PRJ-001"],
      vendorId: vendorMap["VEN-0019"],
      createdById: userMap["procurement"],
      totalAmount: 234230,
      orderDate: "18 Jan 2026",
      expectedDelivery: "21 Jan 2026",
      status: "PENDING_APPROVAL",
      itemsJson: JSON.stringify([{ item: "Tiles", qty: "500 Sq.ft", rate: 468, amount: 234230 }]),
    },
  });

  const del1 = await prisma.delivery.upsert({
    where: { delNo: "DEL-0184" },
    update: {},
    create: {
      delNo: "DEL-0184",
      poId: po1.id,
      projectId: projectMap["PRJ-005"],
      driverOrExecId: userMap["delivery"],
      materialSummary: "Cement – 200 Bags",
      pickupFrom: "Main Warehouse, Hyderabad",
      deliverTo: "ABC Tower Project (Site A)",
      vehicleNo: "TS 09 AB 1234",
      expectedTime: "20 Jan 2026, 02:00 PM",
      distanceKm: 12.4,
      etaMins: 28,
      status: "IN_PROGRESS",
    },
  });

  await prisma.delivery.upsert({
    where: { delNo: "DEL-0183" },
    update: {},
    create: {
      delNo: "DEL-0183",
      poId: po2.id,
      projectId: projectMap["PRJ-006"],
      driverOrExecId: userMap["delivery"],
      materialSummary: "Bricks – 10,000 Nos",
      pickupFrom: "Kompally Kiln Yard",
      deliverTo: "Green Valley Villas (Site B)",
      vehicleNo: "TS 09 CD 5678",
      expectedTime: "21 Jan 2026, 10:00 AM",
      distanceKm: 18.2,
      etaMins: 42,
      status: "PENDING",
    },
  });

  // Material Receipts
  const mrCount = await prisma.materialReceipt.count();
  if (mrCount === 0) {
    await prisma.materialReceipt.createMany({
      data: [
        { grnNo: "GRN-2026-0091", poId: po1.id, deliveryId: del1.id, projectId: projectMap["PRJ-001"], vendorId: vendorMap["VEN-0018"], materialName: "Cement – 100 Bags", orderedQty: 100, receivedQty: 100, unit: "Bags", status: "PENDING_VERIFICATION" },
        { grnNo: "GRN-2026-0092", poId: po2.id, projectId: projectMap["PRJ-001"], vendorId: vendorMap["VEN-0019"], materialName: "Tiles – 500 Sq.ft", orderedQty: 500, receivedQty: 480, unit: "Sq.ft", status: "PENDING_VERIFICATION", remarks: "Short by 20 Sq.ft" },
        { grnNo: "GRN-2026-0093", poId: po1.id, projectId: projectMap["PRJ-001"], vendorId: vendorMap["VEN-0020"], materialName: "Plywood – 25 Sheets", orderedQty: 25, receivedQty: 25, unit: "Sheets", status: "PENDING_VERIFICATION" },
      ],
    });
  }

  // 9. Approvals
  const appCount = await prisma.approvalRequest.count();
  if (appCount === 0) {
    await prisma.approvalRequest.createMany({
      data: [
        { refNo: "IND-2026-0148", type: "MATERIAL_INDENT", title: "Material Indent", subtitle: "IND-2026-0148 • Project: Sindhuja Towers", projectId: projectMap["PRJ-001"], projectName: "Sindhuja Towers", amount: 124500, requestedById: userMap["site_sup"], policy: "SINGLE_MD", status: "PENDING", targetEntityId: indent1.id },
        { refNo: "PO-2026-0142", type: "PURCHASE_ORDER", title: "Purchase Order", subtitle: "PO-2026-0142 • Project: Block A", projectId: projectMap["PRJ-001"], projectName: "Sindhuja Towers", amount: 234230, requestedById: userMap["procurement"], policy: "DUAL_MD", status: "PENDING", targetEntityId: po2.id },
        { refNo: "VEN-0021", type: "VENDOR_APPROVAL", title: "Vendor Approval", subtitle: "VEN-0021 • Sri Sai Materials", projectName: "Company Wide", amount: 0, requestedById: userMap["procurement"], policy: "SINGLE_MD", status: "PENDING", targetEntityId: vendorMap["VEN-0018"] },
        { refNo: "EMP-0030", type: "LEAVE_REQUEST", title: "Employee Leave", subtitle: "EMP-0030 (Ramesh) • 27 Jan – 28 Jan", projectName: "HR & Operations", amount: 0, requestedById: userMap["hr_admin"], policy: "SINGLE_MD", status: "PENDING" },
        { refNo: "PAY-2026-088", type: "PAYMENT_APPROVAL", title: "Vendor Payment", subtitle: "Sri Sai Materials • Against PO-2026-0145", projectId: projectMap["PRJ-001"], projectName: "Sindhuja Towers", amount: 650000, requestedById: userMap["accounts_mgr"], policy: "DUAL_MD", status: "PENDING" },
      ],
    });
  }

  // 10. Financial Accounts & Transactions
  const acctCount = await prisma.financialAccount.count();
  if (acctCount === 0) {
    await prisma.financialAccount.createMany({
      data: [
        { code: "CASH-001", name: "Head Office Cash Book", type: "ASSET", subType: "CASH", balance: 1875000 },
        { code: "BANK-SBI", name: "SBI - 12345678901", type: "ASSET", subType: "BANK", balance: 6280000, accountNumber: "12345678901" },
        { code: "BANK-HDFC", name: "HDFC - 9876543210", type: "ASSET", subType: "BANK", balance: 3000000, accountNumber: "9876543210" },
      ],
    });
  }

  const txCount = await prisma.financialTransaction.count();
  if (txCount === 0) {
    await prisma.financialTransaction.createMany({
      data: [
        { refNo: "TX-2026-001", date: "29 Jan 2026", type: "PAYMENT", category: "Materials", partyType: "VENDOR", partyName: "Sri Sai Materials", projectId: projectMap["PRJ-001"], paymentMethod: "BANK", bankAccountName: "SBI - 12345678901", amount: 124500, status: "POSTED", isPaid: true, remarks: "Material Purchase - Block A", createdById: userMap["accounts_mgr"] },
        { refNo: "TX-2026-002", date: "28 Jan 2026", type: "EXPENSE", category: "Equipment", partyType: "VENDOR", partyName: "Venkat Transport", projectId: projectMap["PRJ-001"], paymentMethod: "UPI", amount: 36000, status: "POSTED", isPaid: true, remarks: "Material Delivery", createdById: userMap["accountant"] },
        { refNo: "TX-2026-003", date: "27 Jan 2026", type: "EXPENSE", category: "Labour", partyType: "CONTRACTOR", partyName: "Srikanth Civil Works", projectId: projectMap["PRJ-002"], paymentMethod: "BANK", bankAccountName: "SBI - 12345678901", amount: 1875000, status: "POSTED", isPaid: true, remarks: "Monthly Labour & Mason Bill", createdById: userMap["accounts_mgr"] },
        { refNo: "TX-2026-004", date: "26 Jan 2026", type: "EXPENSE", category: "Subcontract", partyType: "CONTRACTOR", partyName: "Metro MEP Services", projectId: projectMap["PRJ-005"], paymentMethod: "BANK", bankAccountName: "HDFC - 9876543210", amount: 1450000, status: "POSTED", isPaid: true, remarks: "Electrical & Plumbing Subcontract", createdById: userMap["accounts_mgr"] },
        { refNo: "TX-2026-005", date: "25 Jan 2026", type: "EXPENSE", category: "Materials", partyType: "VENDOR", partyName: "Om Steel Corporation", projectId: projectMap["PRJ-001"], paymentMethod: "BANK", bankAccountName: "SBI - 12345678901", amount: 4250000, status: "POSTED", isPaid: true, remarks: "TMT Steel Bulk Supply", createdById: userMap["accounts_mgr"] },
        { refNo: "TX-2026-006", date: "24 Jan 2026", type: "EXPENSE", category: "Others", partyType: "OTHER", partyName: "Site Utilities & Admin", projectId: projectMap["PRJ-001"], paymentMethod: "CASH", amount: 909500, status: "POSTED", isPaid: true, remarks: "Site electricity, water, admin", createdById: userMap["accountant"] },
        { refNo: "RCPT-01452", date: "29 Jan 2026", type: "RECEIPT", category: "Customer Receipt", partyType: "CUSTOMER", partyName: "Venkatesh Infra", projectId: projectMap["PRJ-001"], paymentMethod: "BANK", bankAccountName: "SBI - 12345678901", amount: 500000, status: "POSTED", isPaid: true, remarks: "Milestone 3 Installment", createdById: userMap["accountant"] },
        { refNo: "RCPT-01451", date: "27 Jan 2026", type: "RECEIPT", category: "Customer Receipt", partyType: "CUSTOMER", partyName: "Priya Constructions", projectId: projectMap["PRJ-002"], paymentMethod: "BANK", bankAccountName: "HDFC - 9876543210", amount: 375000, status: "POSTED", isPaid: true, remarks: "Booking & Slab Payment", createdById: userMap["accountant"] },
      ],
    });
  }

  // 11. Customers
  const custSeed = [
    { code: "Cust-1001", name: "Mr. Suresh Kumar", phone: "+91 98765 11001", projectName: "Sindhuja Towers", totalBilled: 8500000, totalReceived: 4850000, receivableBalance: 3650000 },
    { code: "Cust-1002", name: "Venkatesh Infra", phone: "+91 98765 11002", projectName: "Amma Venture", totalBilled: 6400000, totalReceived: 4000000, receivableBalance: 2400000 },
    { code: "Cust-1003", name: "Priya Constructions", phone: "+91 98765 11003", projectName: "Dhanashree Enclave", totalBilled: 5200000, totalReceived: 3325000, receivableBalance: 1875000 },
    { code: "Cust-1004", name: "Raj Builders", phone: "+91 98765 11004", projectName: "ABC Tower Project", totalBilled: 4100000, totalReceived: 2860000, receivableBalance: 1240000 },
    { code: "Cust-1005", name: "A S Properties", phone: "+91 98765 11005", projectName: "Green Valley Villas", totalBilled: 3200000, totalReceived: 2310000, receivableBalance: 890000 },
  ];
  for (const c of custSeed) {
    await prisma.customer.upsert({ where: { code: c.code }, update: c, create: c });
  }

  // 12. Attendance, Leaves, Payroll
  const attCount = await prisma.attendanceRecord.count();
  if (attCount === 0) {
    for (const u of Object.values(userMap)) {
      await prisma.attendanceRecord.create({
        data: { userId: u, date: "2026-01-20", status: "PRESENT", checkIn: "09:00 AM", checkOut: "06:00 PM" },
      });
    }
  }

  const leaveCount = await prisma.leaveRequest.count();
  if (leaveCount === 0) {
    await prisma.leaveRequest.createMany({
      data: [
        { userId: userMap["site_sup"], leaveType: "Casual Leave", fromDate: "20 Jan 2026", toDate: "21 Jan 2026", days: 2, reason: "Family function", status: "APPROVED" },
        { userId: userMap["delivery"], leaveType: "Sick Leave", fromDate: "22 Jan 2026", toDate: "22 Jan 2026", days: 1, reason: "Medical checkup", status: "PENDING" },
        { userId: userMap["procurement"], leaveType: "Earned Leave", fromDate: "25 Jan 2026", toDate: "27 Jan 2026", days: 3, reason: "Outstation travel", status: "APPROVED" },
      ],
    });
  }

  const payCount = await prisma.payrollRecord.count();
  if (payCount === 0) {
    await prisma.payrollRecord.createMany({
      data: [
        { userId: userMap["employee"], month: "Dec", year: 2025, basicPay: 15000, allowances: 4500, deductions: 1000, netPay: 18500, status: "PAID" },
        { userId: userMap["employee"], month: "Nov", year: 2025, basicPay: 15000, allowances: 4500, deductions: 1000, netPay: 18500, status: "PAID" },
        { userId: userMap["employee"], month: "Oct", year: 2025, basicPay: 14750, allowances: 4500, deductions: 1000, netPay: 18250, status: "PAID" },
        { userId: userMap["project_eng"], month: "Jan", year: 2026, basicPay: 45000, allowances: 12000, deductions: 2000, netPay: 55000, status: "PAID" },
      ],
    });
  }

  // 13. CRM Leads, Quotations, Site Visits, Campaigns
  const leadCount = await prisma.lead.count();
  if (leadCount === 0) {
    await prisma.lead.createMany({
      data: [
        { companyOrName: "ABC Infra Pvt. Ltd.", contactPerson: "Ramesh Kumar", phone: "98765 43210", requirement: "Construction Materials", source: "WEBSITE", temperature: "HOT", status: "NEW", estimatedValue: 1250000, assignedToId: userMap["sales"] },
        { companyOrName: "Green Valley Builders", contactPerson: "Priya Sharma", phone: "99887 66554", requirement: "Project Requirement", source: "SOCIAL", temperature: "WARM", status: "IN_PROGRESS", estimatedValue: 875000, assignedToId: userMap["sales"] },
        { companyOrName: "City Mall Developers", contactPerson: "Venkatesh R", phone: "91234 56789", requirement: "Bulk Materials Supply", source: "ADS", temperature: "COLD", status: "FOLLOW_UP", estimatedValue: 1840000, assignedToId: userMap["sales"] },
        { companyOrName: "Sri Sai Constructions", contactPerson: "Anitha Devi", phone: "93456 78123", requirement: "RCC & Steel Requirement", source: "REFERRAL", temperature: "HOT", status: "CONVERTED", estimatedValue: 620000, assignedToId: userMap["sales"] },
      ],
    });
    await prisma.quotation.createMany({
      data: [
        { qtnNo: "QTN-0256", clientName: "ABC Infra Pvt. Ltd.", amount: 1250000, status: "ACCEPTED", validUntil: "15 Feb 2026" },
        { qtnNo: "QTN-0255", clientName: "Green Valley Builders", amount: 875000, status: "PENDING", validUntil: "18 Feb 2026" },
        { qtnNo: "QTN-0254", clientName: "City Mall Developers", amount: 1840000, status: "SENT", validUntil: "20 Feb 2026" },
      ],
    });
    await prisma.siteVisit.createMany({
      data: [
        { clientName: "ABC Infra Pvt. Ltd.", location: "Kondapur, Hyderabad", scheduledAt: "22 Jan 2026, 11:00 AM", status: "UPCOMING", assignedToId: userMap["sales"] },
        { clientName: "Green Valley Builders", location: "Gachibowli, Hyderabad", scheduledAt: "23 Jan 2026, 03:00 PM", status: "UPCOMING", assignedToId: userMap["sales"] },
      ],
    });
    await prisma.campaign.createMany({
      data: [
        { name: "New Project Launch", channels: "Facebook, Instagram", startDate: "10 Jan 2026", endDate: "31 Jan 2026", budget: 150000, leadsCount: 64, conversions: 18, status: "RUNNING" },
        { name: "Premium Villas Promo", channels: "Google Ads, Facebook", startDate: "01 Feb 2026", endDate: "15 Feb 2026", budget: 200000, leadsCount: 42, conversions: 11, status: "PLANNED" },
        { name: "Brand Awareness Campaign", channels: "Facebook, YouTube", startDate: "01 Dec 2025", endDate: "30 Dec 2025", budget: 120000, leadsCount: 40, conversions: 9, status: "COMPLETED" },
      ],
    });
  }

  // 14. Trips & Fuel
  const tripCount = await prisma.tripRecord.count();
  if (tripCount === 0) {
    await prisma.tripRecord.createMany({
      data: [
        { tripNo: "TRP-001", driverId: userMap["driver"], vehicleNo: "TS 09 AB 1234", routeTitle: "Site A – Central Office", startLoc: "Sindhuja Towers", destLoc: "Central Office, Hyderabad", date: "20 Jan 2026", timeSlot: "09:00 AM – 10:15 AM", distanceKm: 14.2, fuelLitres: 1.8, status: "COMPLETED" },
        { tripNo: "TRP-002", driverId: userMap["driver"], vehicleNo: "TS 09 AB 1234", routeTitle: "Site B – Material Yard", startLoc: "Central Office, Hyderabad", destLoc: "Gachibowli Material Yard", date: "20 Jan 2026", timeSlot: "11:30 AM – 01:00 PM", distanceKm: 18.4, fuelLitres: 2.1, status: "IN_PROGRESS" },
        { tripNo: "TRP-003", driverId: userMap["driver"], vehicleNo: "TS 09 AB 1234", routeTitle: "Site C – Client Visit", startLoc: "Central Office", destLoc: "Kompally Enclave", date: "20 Jan 2026", timeSlot: "02:30 PM – 04:00 PM", distanceKm: 22.0, fuelLitres: 2.5, status: "UPCOMING" },
      ],
    });
    await prisma.fuelEntry.create({
      data: { driverId: userMap["driver"], vehicleNo: "TS 09 AB 1234", date: "20 Jan 2026", fuelType: "Diesel", litres: 12.5, amount: 1150, station: "Indian Oil – Gachibowli", odometerKm: 58420 },
    });
  }

  // 15. Contractor Work Orders
  const woCount = await prisma.contractorWorkOrder.count();
  if (woCount === 0) {
    await prisma.contractorWorkOrder.createMany({
      data: [
        { woNo: "WO-2026-014", contractorId: userMap["contractor"], projectId: projectMap["PRJ-001"], title: "Site A – Office Block Civil Work – Foundation", billValue: 850000, paidAmount: 500000, status: "IN_PROGRESS", progressPct: 68 },
        { woNo: "WO-2026-013", contractorId: userMap["contractor"], projectId: projectMap["PRJ-002"], title: "Site B – Warehouse Structural Work", billValue: 625000, paidAmount: 375000, status: "ASSIGNED", progressPct: 42 },
        { woNo: "WO-2026-012", contractorId: userMap["contractor"], projectId: projectMap["PRJ-003"], title: "Site C – Residential Plastering & Finishing", billValue: 1000000, paidAmount: 945000, status: "COMPLETED", progressPct: 100 },
      ],
    });
  }

  // 16. Visitors, Office Requests, Documents (with Confidential MD Doc), Notifications
  const visCount = await prisma.visitorLog.count();
  if (visCount === 0) {
    await prisma.visitorLog.createMany({
      data: [
        { name: "Ramesh Kumar", company: "ABC Suppliers", purpose: "Material Quotation", hostName: "Anitha Devi", checkInTime: "10:20 AM", status: "CHECKED_IN", date: "20 Jan 2026" },
        { name: "Srinivas R", company: "Material Vendor", purpose: "Invoice Submission", hostName: "Venkatesh R", checkInTime: "11:05 AM", status: "CHECKED_IN", date: "20 Jan 2026" },
        { name: "Anita Sharma", company: "Client Meeting", purpose: "Villa Blueprint Review", hostName: "Praveen Kumar", checkInTime: "11:30 AM", status: "IN_MEETING", date: "20 Jan 2026" },
      ],
    });
    await prisma.officeRequest.createMany({
      data: [
        { reqNo: "REQ-2026-041", itemTitle: "Printer Cartridge – 2 Nos", requestedById: userMap["office_asst"], status: "APPROVED", date: "19 Jan 2026" },
        { reqNo: "REQ-2026-040", itemTitle: "Office Chairs – 4 Nos", requestedById: userMap["office_asst"], status: "PENDING", date: "18 Jan 2026" },
      ],
    });
    await prisma.documentFile.createMany({
      data: [
        { refNo: "SIR-2026-014", title: "Site Inspection Report.pdf", fileType: "PDF", category: "INCOMING", projectId: projectMap["PRJ-001"], isConfidentialMd: false, uploadedById: userMap["project_eng"] },
        { refNo: "VAG-2026-008", title: "Vendor Agreement.docx", fileType: "DOCX", category: "OUTGOING", projectId: projectMap["PRJ-001"], isConfidentialMd: false, uploadedById: userMap["procurement"] },
        { refNo: "MD-CONF-001", title: "Board Capital Allocation & Land Acquisition Note.pdf", fileType: "PDF", category: "CONFIDENTIAL_MD", isConfidentialMd: true, uploadedById: userMap["md1"] },
      ],
    });
    await prisma.notification.createMany({
      data: [
        { userId: userMap["md1"], title: "Pending Dual-MD Approval", message: "PO-2026-0142 (₹2,34,230) awaits your approval.", link: "/approvals" },
        { userId: userMap["md1"], title: "Material Indent Raised", message: "IND-2026-0148 for Sindhuja Towers (₹1,24,500).", link: "/approvals" },
        { userId: userMap["site_sup"], title: "Delivery In Transit", message: "DEL-0184 Cement (200 Bags) arriving at 02:00 PM.", link: "/procurement/receipts" },
      ],
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
