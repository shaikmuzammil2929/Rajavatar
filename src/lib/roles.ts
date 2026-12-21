export type RoleCode =
  | "MD_1"
  | "MD_2"
  | "ACCOUNTS_MANAGER"
  | "ACCOUNTANT"
  | "PROJECT_HEAD"
  | "PROJECT_ENGINEER"
  | "SITE_SUPERVISOR"
  | "PROCUREMENT_EXEC"
  | "DELIVERY_EXEC"
  | "HR_ADMIN"
  | "SALES_EXEC"
  | "MARKETING_EXEC"
  | "OFFICE_ASSISTANT"
  | "DRIVER"
  | "CONTRACTOR"
  | "GENERAL_EMPLOYEE";

export interface RoleDefinition {
  code: RoleCode;
  name: string;
  shortTitle: string;
  subtitle: string;
  color: string;
  defaultRoute: string;
  isMd: boolean;
  permissions: {
    modules: string[];
    canApprove: boolean;
    canCreateProjects: boolean;
    canManageFinance: boolean;
    canPostTransactions: boolean;
    canManageHr: boolean;
    canViewConfidentialMd: boolean;
    canExportReports: boolean;
  };
  bottomNav: { label: string; href: string; icon: string }[];
}

export const ROLES: RoleDefinition[] = [
  {
    code: "MD_1",
    name: "Managing Director 1",
    shortTitle: "Managing Director 1",
    subtitle: "Company-Wide Command & Approvals",
    color: "#FF8500",
    defaultRoute: "/dashboard/md",
    isMd: true,
    permissions: {
      modules: ["*"],
      canApprove: true,
      canCreateProjects: true,
      canManageFinance: true,
      canPostTransactions: true,
      canManageHr: true,
      canViewConfidentialMd: true,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/md", icon: "Home" },
      { label: "Add Task", href: "/tasks/assign", icon: "PlusSquare" },
      { label: "Approvals", href: "/approvals", icon: "ClipboardCheck" },
      { label: "Projects", href: "/projects", icon: "Building2" },
      { label: "Finance", href: "/finance", icon: "Landmark" },
      { label: "Vendors", href: "/procurement/vendors", icon: "Users" },
    ],
  },
  {
    code: "MD_2",
    name: "Managing Director 2",
    shortTitle: "Managing Director 2",
    subtitle: "Executive Performance Viewer (Read-Only)",
    color: "#FF8500",
    defaultRoute: "/dashboard/md",
    isMd: true,
    permissions: {
      modules: ["*"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: true,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/md", icon: "Home" },
      { label: "Add Task", href: "/tasks/assign", icon: "PlusSquare" },
      { label: "Approvals", href: "/approvals", icon: "ClipboardCheck" },
      { label: "Projects", href: "/projects", icon: "Building2" },
      { label: "Finance", href: "/finance", icon: "Landmark" },
      { label: "Vendors", href: "/procurement/vendors", icon: "Users" },
    ],
  },
  {
    code: "ACCOUNTS_MANAGER",
    name: "Accounts Manager",
    shortTitle: "Accounts & Finance",
    subtitle: "Company Financial Management",
    color: "#16A34A",
    defaultRoute: "/dashboard/accounts-manager",
    isMd: false,
    permissions: {
      modules: ["accounts", "finance", "ledgers", "vouchers", "reports", "tasks", "projects", "vendors", "customers", "approvals", "documents"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: true,
      canPostTransactions: true,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/accounts-manager", icon: "Home" },
      { label: "Projects", href: "/projects", icon: "Building2" },
      { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
      { label: "Accounts", href: "/finance", icon: "Landmark" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "ACCOUNTANT",
    name: "Accountant",
    shortTitle: "Accountant",
    subtitle: "Accounts & Bookkeeping",
    color: "#16A34A",
    defaultRoute: "/dashboard/accountant",
    isMd: false,
    permissions: {
      modules: ["accounts", "finance", "ledgers", "vouchers", "reports", "tasks", "vendors", "customers"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: true,
      canPostTransactions: true,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/accountant", icon: "Home" },
      { label: "Accounts", href: "/finance", icon: "Landmark" },
      { label: "Vouchers", href: "/finance/vouchers", icon: "Receipt" },
      { label: "Reports", href: "/reports", icon: "FileBarChart" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "PROJECT_HEAD",
    name: "Project Head / Project Executive",
    shortTitle: "Project Head",
    subtitle: "Multi-Project Execution & Oversight",
    color: "#0755AD",
    defaultRoute: "/dashboard/project-head",
    isMd: false,
    permissions: {
      modules: ["projects", "tasks", "site-updates", "procurement", "materials", "reports", "employees", "contractors", "documents"],
      canApprove: false,
      canCreateProjects: true,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/project-head", icon: "Home" },
      { label: "Projects", href: "/projects", icon: "Building2" },
      { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
      { label: "Reports", href: "/reports", icon: "FileBarChart" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "PROJECT_ENGINEER",
    name: "Project Engineer",
    shortTitle: "Project Engineer",
    subtitle: "Project Execution & Site Management",
    color: "#0755AD",
    defaultRoute: "/dashboard/project-engineer",
    isMd: false,
    permissions: {
      modules: ["projects", "tasks", "site-updates", "materials", "procurement", "reports", "documents"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/project-engineer", icon: "Home" },
      { label: "Projects", href: "/projects", icon: "Building2" },
      { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
      { label: "Reports", href: "/reports", icon: "FileBarChart" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "SITE_SUPERVISOR",
    name: "Site Supervisor",
    shortTitle: "Site Supervisor",
    subtitle: "Daily Site Tasks, Updates & Receipts",
    color: "#0755AD",
    defaultRoute: "/dashboard/site-supervisor",
    isMd: false,
    permissions: {
      modules: ["tasks", "site-updates", "materials", "receipts", "projects", "attendance"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/site-supervisor", icon: "Home" },
      { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
      { label: "Site Updates", href: "/site-updates", icon: "Camera" },
      { label: "Materials", href: "/procurement/receipts", icon: "PackageCheck" },
      { label: "Profile", href: "/profile", icon: "User" },
    ],
  },
  {
    code: "PROCUREMENT_EXEC",
    name: "Procurement Executive",
    shortTitle: "Procurement Executive",
    subtitle: "Purchase • Vendors • Materials",
    color: "#0755AD",
    defaultRoute: "/dashboard/procurement",
    isMd: false,
    permissions: {
      modules: ["procurement", "indents", "purchase-orders", "vendors", "materials", "deliveries", "receipts", "tasks"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/procurement", icon: "Home" },
      { label: "Requests", href: "/procurement/indents", icon: "FileText" },
      { label: "Orders", href: "/procurement/purchase-orders", icon: "ShoppingCart" },
      { label: "Vendors", href: "/procurement/vendors", icon: "Users" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "DELIVERY_EXEC",
    name: "Delivery Executive",
    shortTitle: "Delivery Executive",
    subtitle: "Material Delivery & Site Dispatch",
    color: "#0755AD",
    defaultRoute: "/dashboard/delivery",
    isMd: false,
    permissions: {
      modules: ["deliveries", "tasks", "projects", "receipts"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/delivery", icon: "Home" },
      { label: "Deliveries", href: "/deliveries", icon: "Truck" },
      { label: "Pickup", href: "/deliveries?tab=PENDING", icon: "Package" },
      { label: "History", href: "/deliveries?tab=DELIVERED", icon: "History" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "HR_ADMIN",
    name: "HR Administrator",
    shortTitle: "HR Administrator",
    subtitle: "People • Attendance • Payroll • Compliance",
    color: "#0755AD",
    defaultRoute: "/dashboard/hr",
    isMd: false,
    permissions: {
      modules: ["employees", "attendance", "leave", "payroll", "documents", "tasks", "reports"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: true,
      canViewConfidentialMd: false,
      canExportReports: true,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/hr", icon: "Home" },
      { label: "Employees", href: "/employees", icon: "Users" },
      { label: "Attendance", href: "/employees/attendance", icon: "CalendarCheck" },
      { label: "Payroll", href: "/employees/payroll", icon: "IndianRupee" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "SALES_EXEC",
    name: "Sales Executive",
    shortTitle: "Sales Executive",
    subtitle: "Leads • Visits • Quotations • Sales",
    color: "#0755AD",
    defaultRoute: "/dashboard/sales",
    isMd: false,
    permissions: {
      modules: ["crm", "leads", "quotations", "site-visits", "customers", "tasks", "reports"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/sales", icon: "Home" },
      { label: "Leads", href: "/crm/leads", icon: "Users" },
      { label: "Visits", href: "/crm/visits", icon: "MapPin" },
      { label: "Orders", href: "/crm/quotations", icon: "FileSpreadsheet" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "MARKETING_EXEC",
    name: "Marketing Executive",
    shortTitle: "Marketing Executive",
    subtitle: "Digital Marketing • Promotions • Leads",
    color: "#0755AD",
    defaultRoute: "/dashboard/marketing",
    isMd: false,
    permissions: {
      modules: ["marketing", "campaigns", "leads", "reports", "tasks"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/marketing", icon: "Home" },
      { label: "Campaigns", href: "/marketing/campaigns", icon: "Megaphone" },
      { label: "Leads", href: "/crm/leads", icon: "Users" },
      { label: "Reports", href: "/reports", icon: "FileBarChart" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "OFFICE_ASSISTANT",
    name: "Office Assistant",
    shortTitle: "Office Assistant",
    subtitle: "Office Operations • Support • Coordination",
    color: "#0755AD",
    defaultRoute: "/dashboard/office-assistant",
    isMd: false,
    permissions: {
      modules: ["tasks", "visitors", "office-requests", "documents", "inventory"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/office-assistant", icon: "Home" },
      { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
      { label: "Visitors", href: "/operations/visitors", icon: "UserCheck" },
      { label: "Requests", href: "/operations/requests", icon: "ClipboardList" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "DRIVER",
    name: "Driver",
    shortTitle: "Driver",
    subtitle: "Vehicle Operations • Trip • Fuel • Maintenance",
    color: "#0755AD",
    defaultRoute: "/dashboard/driver",
    isMd: false,
    permissions: {
      modules: ["trips", "fuel", "vehicle", "tasks", "attendance", "leave"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/driver", icon: "Home" },
      { label: "Trips", href: "/fleet/trips", icon: "MapPin" },
      { label: "Vehicle", href: "/fleet/vehicle", icon: "Car" },
      { label: "Requests", href: "/fleet/fuel", icon: "Fuel" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "CONTRACTOR",
    name: "Contractor",
    shortTitle: "Contractor",
    subtitle: "Projects • Work Orders • Teams • Billing",
    color: "#0755AD",
    defaultRoute: "/dashboard/contractor",
    isMd: false,
    permissions: {
      modules: ["work-orders", "projects", "site-updates", "billing", "tasks"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/contractor", icon: "Home" },
      { label: "Projects", href: "/projects", icon: "Building2" },
      { label: "Work Orders", href: "/contractor/work-orders", icon: "ClipboardList" },
      { label: "Billing", href: "/contractor/billing", icon: "IndianRupee" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
  {
    code: "GENERAL_EMPLOYEE",
    name: "General Employee",
    shortTitle: "General Employee",
    subtitle: "Work • Attendance • Tasks • Payroll",
    color: "#0755AD",
    defaultRoute: "/dashboard/employee",
    isMd: false,
    permissions: {
      modules: ["tasks", "attendance", "leave", "payslips", "profile", "projects"],
      canApprove: false,
      canCreateProjects: false,
      canManageFinance: false,
      canPostTransactions: false,
      canManageHr: false,
      canViewConfidentialMd: false,
      canExportReports: false,
    },
    bottomNav: [
      { label: "Home", href: "/dashboard/employee", icon: "Home" },
      { label: "Attendance", href: "/employees/attendance", icon: "CalendarCheck" },
      { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
      { label: "Leave", href: "/employees/leave", icon: "Umbrella" },
      { label: "More", href: "/more", icon: "LayoutGrid" },
    ],
  },
];

export function getRoleDef(code: string): RoleDefinition {
  return ROLES.find((r) => r.code === code) || ROLES[ROLES.length - 1];
}
