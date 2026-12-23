export interface ScreenSpec {
  id: string;
  pageNumber: number;
  slug: string;
  route: string;
  title: string;
  category: string;
  implemented: boolean;
  catalogIndex: number | null;
}

export const SCREENS_MANIFEST: ScreenSpec[] = [
  {
    "id": "screen-001",
    "pageNumber": 1,
    "slug": "screen-001",
    "route": "/screens/screen-001",
    "title": "Splash Screen",
    "category": "Authentication",
    "implemented": true,
    "catalogIndex": null
  },
  {
    "id": "screen-002",
    "pageNumber": 2,
    "slug": "screen-002",
    "route": "/screens/screen-002",
    "title": "Login to Your Account",
    "category": "Authentication",
    "implemented": true,
    "catalogIndex": null
  },
  {
    "id": "screen-003",
    "pageNumber": 3,
    "slug": "screen-003",
    "route": "/screens/screen-003",
    "title": "Select User Role",
    "category": "Authentication",
    "implemented": true,
    "catalogIndex": null
  },
  {
    "id": "screen-004",
    "pageNumber": 4,
    "slug": "screen-004",
    "route": "/screens/screen-004",
    "title": "Home",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 0
  },
  {
    "id": "screen-005",
    "pageNumber": 5,
    "slug": "screen-005",
    "route": "/screens/screen-005",
    "title": "Assign Tasks",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 1
  },
  {
    "id": "screen-006",
    "pageNumber": 6,
    "slug": "screen-006",
    "route": "/screens/screen-006",
    "title": "Assign New Task",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 2
  },
  {
    "id": "screen-007",
    "pageNumber": 7,
    "slug": "screen-007",
    "route": "/screens/screen-007",
    "title": "Approvals",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 3
  },
  {
    "id": "screen-008",
    "pageNumber": 8,
    "slug": "screen-008",
    "route": "/screens/screen-008",
    "title": "Indent Details",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 4
  },
  {
    "id": "screen-009",
    "pageNumber": 9,
    "slug": "screen-009",
    "route": "/screens/screen-009",
    "title": "Assign Delivery Executive",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 5
  },
  {
    "id": "screen-010",
    "pageNumber": 10,
    "slug": "screen-010",
    "route": "/screens/screen-010",
    "title": "Projects",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 6
  },
  {
    "id": "screen-011",
    "pageNumber": 11,
    "slug": "screen-011",
    "route": "/screens/screen-011",
    "title": "Project Workspace",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 7
  },
  {
    "id": "screen-012",
    "pageNumber": 12,
    "slug": "screen-012",
    "route": "/screens/screen-012",
    "title": "Add Project",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 8
  },
  {
    "id": "screen-013",
    "pageNumber": 13,
    "slug": "screen-013",
    "route": "/screens/screen-013",
    "title": "Finance",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 9
  },
  {
    "id": "screen-014",
    "pageNumber": 14,
    "slug": "screen-014",
    "route": "/screens/screen-014",
    "title": "Direct Expense Entry",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 10
  },
  {
    "id": "screen-015",
    "pageNumber": 15,
    "slug": "screen-015",
    "route": "/screens/screen-015",
    "title": "Pending Payments",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 11
  },
  {
    "id": "screen-016",
    "pageNumber": 16,
    "slug": "screen-016",
    "route": "/screens/screen-016",
    "title": "Process Payment",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 12
  },
  {
    "id": "screen-017",
    "pageNumber": 17,
    "slug": "screen-017",
    "route": "/screens/screen-017",
    "title": "Contractor Payments",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 13
  },
  {
    "id": "screen-018",
    "pageNumber": 18,
    "slug": "screen-018",
    "route": "/screens/screen-018",
    "title": "Contractor Payment Detail",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 14
  },
  {
    "id": "screen-019",
    "pageNumber": 19,
    "slug": "screen-019",
    "route": "/screens/screen-019",
    "title": "Client Receipts",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 15
  },
  {
    "id": "screen-020",
    "pageNumber": 20,
    "slug": "screen-020",
    "route": "/screens/screen-020",
    "title": "Record Client Payment",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 16
  },
  {
    "id": "screen-021",
    "pageNumber": 21,
    "slug": "screen-021",
    "route": "/screens/screen-021",
    "title": "Client Ledger",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 17
  },
  {
    "id": "screen-022",
    "pageNumber": 22,
    "slug": "screen-022",
    "route": "/screens/screen-022",
    "title": "Add Additional Cost",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 18
  },
  {
    "id": "screen-023",
    "pageNumber": 23,
    "slug": "screen-023",
    "route": "/screens/screen-023",
    "title": "Internal Transfers",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 19
  },
  {
    "id": "screen-024",
    "pageNumber": 24,
    "slug": "screen-024",
    "route": "/screens/screen-024",
    "title": "Transfer Funds",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 20
  },
  {
    "id": "screen-025",
    "pageNumber": 25,
    "slug": "screen-025",
    "route": "/screens/screen-025",
    "title": "Salary Advance",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 21
  },
  {
    "id": "screen-026",
    "pageNumber": 26,
    "slug": "screen-026",
    "route": "/screens/screen-026",
    "title": "Loan / Hand Loan",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 22
  },
  {
    "id": "screen-027",
    "pageNumber": 27,
    "slug": "screen-027",
    "route": "/screens/screen-027",
    "title": "Loan Receivables",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 23
  },
  {
    "id": "screen-028",
    "pageNumber": 28,
    "slug": "screen-028",
    "route": "/screens/screen-028",
    "title": "Vendors",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 24
  },
  {
    "id": "screen-029",
    "pageNumber": 29,
    "slug": "screen-029",
    "route": "/screens/screen-029",
    "title": "Add Vendor",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 25
  },
  {
    "id": "screen-030",
    "pageNumber": 30,
    "slug": "screen-030",
    "route": "/screens/screen-030",
    "title": "Vendor Ledger",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 26
  },
  {
    "id": "screen-031",
    "pageNumber": 31,
    "slug": "screen-031",
    "route": "/screens/screen-031",
    "title": "Unaccounted Bank Entries",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 27
  },
  {
    "id": "screen-032",
    "pageNumber": 32,
    "slug": "screen-032",
    "route": "/screens/screen-032",
    "title": "Add Bank Entry Details",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 28
  },
  {
    "id": "screen-033",
    "pageNumber": 33,
    "slug": "screen-033",
    "route": "/screens/screen-033",
    "title": "Voucher Authentication",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 29
  },
  {
    "id": "screen-034",
    "pageNumber": 34,
    "slug": "screen-034",
    "route": "/screens/screen-034",
    "title": "Material Discrepancy",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 30
  },
  {
    "id": "screen-035",
    "pageNumber": 35,
    "slug": "screen-035",
    "route": "/screens/screen-035",
    "title": "Home",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 31
  },
  {
    "id": "screen-036",
    "pageNumber": 36,
    "slug": "screen-036",
    "route": "/screens/screen-036",
    "title": "Projects",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 32
  },
  {
    "id": "screen-037",
    "pageNumber": 37,
    "slug": "screen-037",
    "route": "/screens/screen-037",
    "title": "Project Details",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 33
  },
  {
    "id": "screen-038",
    "pageNumber": 38,
    "slug": "screen-038",
    "route": "/screens/screen-038",
    "title": "Finance",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 34
  },
  {
    "id": "screen-039",
    "pageNumber": 39,
    "slug": "screen-039",
    "route": "/screens/screen-039",
    "title": "Approval History",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 35
  },
  {
    "id": "screen-040",
    "pageNumber": 40,
    "slug": "screen-040",
    "route": "/screens/screen-040",
    "title": "Reports",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 36
  },
  {
    "id": "screen-041",
    "pageNumber": 41,
    "slug": "screen-041",
    "route": "/screens/screen-041",
    "title": "Profile",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 37
  },
  {
    "id": "screen-042",
    "pageNumber": 42,
    "slug": "screen-042",
    "route": "/screens/screen-042",
    "title": "Home",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 38
  },
  {
    "id": "screen-043",
    "pageNumber": 43,
    "slug": "screen-043",
    "route": "/screens/screen-043",
    "title": "Accounts Dashboard",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 39
  },
  {
    "id": "screen-044",
    "pageNumber": 44,
    "slug": "screen-044",
    "route": "/screens/screen-044",
    "title": "Vouchers",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 40
  },
  {
    "id": "screen-045",
    "pageNumber": 45,
    "slug": "screen-045",
    "route": "/screens/screen-045",
    "title": "Create Voucher",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 41
  },
  {
    "id": "screen-046",
    "pageNumber": 46,
    "slug": "screen-046",
    "route": "/screens/screen-046",
    "title": "Voucher Detail",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 42
  },
  {
    "id": "screen-047",
    "pageNumber": 47,
    "slug": "screen-047",
    "route": "/screens/screen-047",
    "title": "Approvals",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 43
  },
  {
    "id": "screen-048",
    "pageNumber": 48,
    "slug": "screen-048",
    "route": "/screens/screen-048",
    "title": "Accounting Tasks",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 44
  },
  {
    "id": "screen-049",
    "pageNumber": 49,
    "slug": "screen-049",
    "route": "/screens/screen-049",
    "title": "Ledger",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 45
  },
  {
    "id": "screen-050",
    "pageNumber": 50,
    "slug": "screen-050",
    "route": "/screens/screen-050",
    "title": "Individual Ledger",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 46
  },
  {
    "id": "screen-051",
    "pageNumber": 51,
    "slug": "screen-051",
    "route": "/screens/screen-051",
    "title": "Payments",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 47
  },
  {
    "id": "screen-052",
    "pageNumber": 52,
    "slug": "screen-052",
    "route": "/screens/screen-052",
    "title": "Update Payment Records",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 48
  },
  {
    "id": "screen-053",
    "pageNumber": 53,
    "slug": "screen-053",
    "route": "/screens/screen-053",
    "title": "Expenditure",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 49
  },
  {
    "id": "screen-054",
    "pageNumber": 54,
    "slug": "screen-054",
    "route": "/screens/screen-054",
    "title": "Cash Expenditure Sheet",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 50
  },
  {
    "id": "screen-055",
    "pageNumber": 55,
    "slug": "screen-055",
    "route": "/screens/screen-055",
    "title": "Bank Expenditure Sheet",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 51
  },
  {
    "id": "screen-056",
    "pageNumber": 56,
    "slug": "screen-056",
    "route": "/screens/screen-056",
    "title": "Bank & Cash",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 52
  },
  {
    "id": "screen-057",
    "pageNumber": 57,
    "slug": "screen-057",
    "route": "/screens/screen-057",
    "title": "Import Bank Statement",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 53
  },
  {
    "id": "screen-058",
    "pageNumber": 58,
    "slug": "screen-058",
    "route": "/screens/screen-058",
    "title": "Bank Reconciliation",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 54
  },
  {
    "id": "screen-059",
    "pageNumber": 59,
    "slug": "screen-059",
    "route": "/screens/screen-059",
    "title": "Reconcile Transaction",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 55
  },
  {
    "id": "screen-060",
    "pageNumber": 60,
    "slug": "screen-060",
    "route": "/screens/screen-060",
    "title": "Receipts",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 56
  },
  {
    "id": "screen-061",
    "pageNumber": 61,
    "slug": "screen-061",
    "route": "/screens/screen-061",
    "title": "Record Client Receipt",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 57
  },
  {
    "id": "screen-062",
    "pageNumber": 62,
    "slug": "screen-062",
    "route": "/screens/screen-062",
    "title": "Receipt Voucher",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 58
  },
  {
    "id": "screen-063",
    "pageNumber": 63,
    "slug": "screen-063",
    "route": "/screens/screen-063",
    "title": "Payment Acknowledgement",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 59
  },
  {
    "id": "screen-064",
    "pageNumber": 64,
    "slug": "screen-064",
    "route": "/screens/screen-064",
    "title": "Journal",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 60
  },
  {
    "id": "screen-065",
    "pageNumber": 65,
    "slug": "screen-065",
    "route": "/screens/screen-065",
    "title": "Create Journal Entry",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 61
  },
  {
    "id": "screen-066",
    "pageNumber": 66,
    "slug": "screen-066",
    "route": "/screens/screen-066",
    "title": "GST and Tax Records",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 62
  },
  {
    "id": "screen-067",
    "pageNumber": 67,
    "slug": "screen-067",
    "route": "/screens/screen-067",
    "title": "Reports",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 63
  },
  {
    "id": "screen-068",
    "pageNumber": 68,
    "slug": "screen-068",
    "route": "/screens/screen-068",
    "title": "Settings",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 64
  },
  {
    "id": "screen-069",
    "pageNumber": 69,
    "slug": "screen-069",
    "route": "/screens/screen-069",
    "title": "Home",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 65
  },
  {
    "id": "screen-070",
    "pageNumber": 70,
    "slug": "screen-070",
    "route": "/screens/screen-070",
    "title": "My Projects",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 66
  },
  {
    "id": "screen-071",
    "pageNumber": 71,
    "slug": "screen-071",
    "route": "/screens/screen-071",
    "title": "Project Workspace",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 67
  },
  {
    "id": "screen-072",
    "pageNumber": 72,
    "slug": "screen-072",
    "route": "/screens/screen-072",
    "title": "Update Project Progress",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 68
  },
  {
    "id": "screen-073",
    "pageNumber": 73,
    "slug": "screen-073",
    "route": "/screens/screen-073",
    "title": "Material Indents",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 69
  },
  {
    "id": "screen-074",
    "pageNumber": 74,
    "slug": "screen-074",
    "route": "/screens/screen-074",
    "title": "Raise Material Indent",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 70
  },
  {
    "id": "screen-075",
    "pageNumber": 75,
    "slug": "screen-075",
    "route": "/screens/screen-075",
    "title": "Unregistered Vendor",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 71
  },
  {
    "id": "screen-076",
    "pageNumber": 76,
    "slug": "screen-076",
    "route": "/screens/screen-076",
    "title": "Indent Tracking",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 72
  },
  {
    "id": "screen-077",
    "pageNumber": 77,
    "slug": "screen-077",
    "route": "/screens/screen-077",
    "title": "Material Receipt",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 73
  },
  {
    "id": "screen-078",
    "pageNumber": 78,
    "slug": "screen-078",
    "route": "/screens/screen-078",
    "title": "Verify Material Receipt",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 74
  },
  {
    "id": "screen-079",
    "pageNumber": 79,
    "slug": "screen-079",
    "route": "/screens/screen-079",
    "title": "Contractors",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 75
  },
  {
    "id": "screen-080",
    "pageNumber": 80,
    "slug": "screen-080",
    "route": "/screens/screen-080",
    "title": "Contractor Payment Request",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 76
  },
  {
    "id": "screen-081",
    "pageNumber": 81,
    "slug": "screen-081",
    "route": "/screens/screen-081",
    "title": "Assigned Tasks",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 77
  },
  {
    "id": "screen-082",
    "pageNumber": 82,
    "slug": "screen-082",
    "route": "/screens/screen-082",
    "title": "Task Details",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 78
  },
  {
    "id": "screen-083",
    "pageNumber": 83,
    "slug": "screen-083",
    "route": "/screens/screen-083",
    "title": "Update Task Status",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 79
  },
  {
    "id": "screen-084",
    "pageNumber": 84,
    "slug": "screen-084",
    "route": "/screens/screen-084",
    "title": "Payment Requests",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 80
  },
  {
    "id": "screen-085",
    "pageNumber": 85,
    "slug": "screen-085",
    "route": "/screens/screen-085",
    "title": "Request for Payment",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 81
  },
  {
    "id": "screen-086",
    "pageNumber": 86,
    "slug": "screen-086",
    "route": "/screens/screen-086",
    "title": "My Cash Holding",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 82
  },
  {
    "id": "screen-087",
    "pageNumber": 87,
    "slug": "screen-087",
    "route": "/screens/screen-087",
    "title": "Confirm Funds Received",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 83
  },
  {
    "id": "screen-088",
    "pageNumber": 88,
    "slug": "screen-088",
    "route": "/screens/screen-088",
    "title": "Home",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 84
  },
  {
    "id": "screen-089",
    "pageNumber": 89,
    "slug": "screen-089",
    "route": "/screens/screen-089",
    "title": "My Site",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 85
  },
  {
    "id": "screen-090",
    "pageNumber": 90,
    "slug": "screen-090",
    "route": "/screens/screen-090",
    "title": "Daily Site Update",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 86
  },
  {
    "id": "screen-091",
    "pageNumber": 91,
    "slug": "screen-091",
    "route": "/screens/screen-091",
    "title": "Raise Material Indent",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 87
  },
  {
    "id": "screen-092",
    "pageNumber": 92,
    "slug": "screen-092",
    "route": "/screens/screen-092",
    "title": "Incoming Materials",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 88
  },
  {
    "id": "screen-093",
    "pageNumber": 93,
    "slug": "screen-093",
    "route": "/screens/screen-093",
    "title": "Dispatch Details",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 89
  },
  {
    "id": "screen-094",
    "pageNumber": 94,
    "slug": "screen-094",
    "route": "/screens/screen-094",
    "title": "Material Receipt Verification",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 90
  },
  {
    "id": "screen-095",
    "pageNumber": 95,
    "slug": "screen-095",
    "route": "/screens/screen-095",
    "title": "Report Quantity Discrepancy",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 91
  },
  {
    "id": "screen-096",
    "pageNumber": 96,
    "slug": "screen-096",
    "route": "/screens/screen-096",
    "title": "Material Receipt History",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 92
  },
  {
    "id": "screen-097",
    "pageNumber": 97,
    "slug": "screen-097",
    "route": "/screens/screen-097",
    "title": "Assigned Tasks",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 93
  },
  {
    "id": "screen-098",
    "pageNumber": 98,
    "slug": "screen-098",
    "route": "/screens/screen-098",
    "title": "Task Details",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 94
  },
  {
    "id": "screen-099",
    "pageNumber": 99,
    "slug": "screen-099",
    "route": "/screens/screen-099",
    "title": "Update Task Status",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 95
  },
  {
    "id": "screen-100",
    "pageNumber": 100,
    "slug": "screen-100",
    "route": "/screens/screen-100",
    "title": "Payment Requests",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 96
  },
  {
    "id": "screen-101",
    "pageNumber": 101,
    "slug": "screen-101",
    "route": "/screens/screen-101",
    "title": "Request for Payment",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 97
  },
  {
    "id": "screen-102",
    "pageNumber": 102,
    "slug": "screen-102",
    "route": "/screens/screen-102",
    "title": "My Cash Holding",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 98
  },
  {
    "id": "screen-103",
    "pageNumber": 103,
    "slug": "screen-103",
    "route": "/screens/screen-103",
    "title": "Confirm Funds Received",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 99
  },
  {
    "id": "screen-104",
    "pageNumber": 104,
    "slug": "screen-104",
    "route": "/screens/screen-104",
    "title": "Home",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 100
  },
  {
    "id": "screen-105",
    "pageNumber": 105,
    "slug": "screen-105",
    "route": "/screens/screen-105",
    "title": "Assigned Indents",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 101
  },
  {
    "id": "screen-106",
    "pageNumber": 106,
    "slug": "screen-106",
    "route": "/screens/screen-106",
    "title": "Indent Details",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 102
  },
  {
    "id": "screen-107",
    "pageNumber": 107,
    "slug": "screen-107",
    "route": "/screens/screen-107",
    "title": "Vendor Confirmation",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 103
  },
  {
    "id": "screen-108",
    "pageNumber": 108,
    "slug": "screen-108",
    "route": "/screens/screen-108",
    "title": "Purchase Payment Options",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 104
  },
  {
    "id": "screen-109",
    "pageNumber": 109,
    "slug": "screen-109",
    "route": "/screens/screen-109",
    "title": "Pay Later",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 105
  },
  {
    "id": "screen-110",
    "pageNumber": 110,
    "slug": "screen-110",
    "route": "/screens/screen-110",
    "title": "Online Payment Request",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 106
  },
  {
    "id": "screen-111",
    "pageNumber": 111,
    "slug": "screen-111",
    "route": "/screens/screen-111",
    "title": "Record Cash Paid",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 107
  },
  {
    "id": "screen-112",
    "pageNumber": 112,
    "slug": "screen-112",
    "route": "/screens/screen-112",
    "title": "Material Dispatch",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 108
  },
  {
    "id": "screen-113",
    "pageNumber": 113,
    "slug": "screen-113",
    "route": "/screens/screen-113",
    "title": "Dispatch Confirmation",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 109
  },
  {
    "id": "screen-114",
    "pageNumber": 114,
    "slug": "screen-114",
    "route": "/screens/screen-114",
    "title": "Delivery History",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 110
  },
  {
    "id": "screen-115",
    "pageNumber": 115,
    "slug": "screen-115",
    "route": "/screens/screen-115",
    "title": "Assigned Tasks",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 111
  },
  {
    "id": "screen-116",
    "pageNumber": 116,
    "slug": "screen-116",
    "route": "/screens/screen-116",
    "title": "Task Details",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 112
  },
  {
    "id": "screen-117",
    "pageNumber": 117,
    "slug": "screen-117",
    "route": "/screens/screen-117",
    "title": "Update Task Status",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 113
  },
  {
    "id": "screen-118",
    "pageNumber": 118,
    "slug": "screen-118",
    "route": "/screens/screen-118",
    "title": "Payment Requests",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 114
  },
  {
    "id": "screen-119",
    "pageNumber": 119,
    "slug": "screen-119",
    "route": "/screens/screen-119",
    "title": "Request for Payment",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 115
  },
  {
    "id": "screen-120",
    "pageNumber": 120,
    "slug": "screen-120",
    "route": "/screens/screen-120",
    "title": "My Cash Holding",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 116
  },
  {
    "id": "screen-121",
    "pageNumber": 121,
    "slug": "screen-121",
    "route": "/screens/screen-121",
    "title": "Confirm Funds Received",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 117
  },
  {
    "id": "screen-122",
    "pageNumber": 122,
    "slug": "screen-122",
    "route": "/screens/screen-122",
    "title": "Submit Cash Expense",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 118
  },
  {
    "id": "screen-123",
    "pageNumber": 123,
    "slug": "screen-123",
    "route": "/screens/screen-123",
    "title": "Home",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 119
  },
  {
    "id": "screen-124",
    "pageNumber": 124,
    "slug": "screen-124",
    "route": "/screens/screen-124",
    "title": "Employees",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 120
  },
  {
    "id": "screen-125",
    "pageNumber": 125,
    "slug": "screen-125",
    "route": "/screens/screen-125",
    "title": "Add Employee",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 121
  },
  {
    "id": "screen-126",
    "pageNumber": 126,
    "slug": "screen-126",
    "route": "/screens/screen-126",
    "title": "Employee Profile",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 122
  },
  {
    "id": "screen-127",
    "pageNumber": 127,
    "slug": "screen-127",
    "route": "/screens/screen-127",
    "title": "Attendance",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 123
  },
  {
    "id": "screen-128",
    "pageNumber": 128,
    "slug": "screen-128",
    "route": "/screens/screen-128",
    "title": "Mark Attendance",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 124
  },
  {
    "id": "screen-129",
    "pageNumber": 129,
    "slug": "screen-129",
    "route": "/screens/screen-129",
    "title": "Leave Requests",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 125
  },
  {
    "id": "screen-130",
    "pageNumber": 130,
    "slug": "screen-130",
    "route": "/screens/screen-130",
    "title": "Leave Request Details",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 126
  },
  {
    "id": "screen-131",
    "pageNumber": 131,
    "slug": "screen-131",
    "route": "/screens/screen-131",
    "title": "Payroll",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 127
  },
  {
    "id": "screen-132",
    "pageNumber": 132,
    "slug": "screen-132",
    "route": "/screens/screen-132",
    "title": "Prepare Employee Payroll",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 128
  },
  {
    "id": "screen-133",
    "pageNumber": 133,
    "slug": "screen-133",
    "route": "/screens/screen-133",
    "title": "Salary Slip",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 129
  },
  {
    "id": "screen-134",
    "pageNumber": 134,
    "slug": "screen-134",
    "route": "/screens/screen-134",
    "title": "Salary Advances",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 130
  },
  {
    "id": "screen-135",
    "pageNumber": 135,
    "slug": "screen-135",
    "route": "/screens/screen-135",
    "title": "Salary Advance Adjustment",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 131
  },
  {
    "id": "screen-136",
    "pageNumber": 136,
    "slug": "screen-136",
    "route": "/screens/screen-136",
    "title": "Office Expenses",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 132
  },
  {
    "id": "screen-137",
    "pageNumber": 137,
    "slug": "screen-137",
    "route": "/screens/screen-137",
    "title": "Office Expense Request",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 133
  },
  {
    "id": "screen-138",
    "pageNumber": 138,
    "slug": "screen-138",
    "route": "/screens/screen-138",
    "title": "Office Expense Detail",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 134
  },
  {
    "id": "screen-139",
    "pageNumber": 139,
    "slug": "screen-139",
    "route": "/screens/screen-139",
    "title": "Assigned Tasks",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 135
  },
  {
    "id": "screen-140",
    "pageNumber": 140,
    "slug": "screen-140",
    "route": "/screens/screen-140",
    "title": "Task Details",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 136
  },
  {
    "id": "screen-141",
    "pageNumber": 141,
    "slug": "screen-141",
    "route": "/screens/screen-141",
    "title": "Update Task Status",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 137
  },
  {
    "id": "screen-142",
    "pageNumber": 142,
    "slug": "screen-142",
    "route": "/screens/screen-142",
    "title": "My Cash Holding",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 138
  },
  {
    "id": "screen-143",
    "pageNumber": 143,
    "slug": "screen-143",
    "route": "/screens/screen-143",
    "title": "Confirm Funds Received",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 139
  },
  {
    "id": "screen-144",
    "pageNumber": 144,
    "slug": "screen-144",
    "route": "/screens/screen-144",
    "title": "HR Reports",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 140
  },
  {
    "id": "screen-145",
    "pageNumber": 145,
    "slug": "screen-145",
    "route": "/screens/screen-145",
    "title": "Task Progress",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 141
  },
  {
    "id": "screen-146",
    "pageNumber": 146,
    "slug": "screen-146",
    "route": "/screens/screen-146",
    "title": "Review Payment Request",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 142
  },
  {
    "id": "screen-147",
    "pageNumber": 147,
    "slug": "screen-147",
    "route": "/screens/screen-147",
    "title": "Cash Expenditure",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 143
  },
  {
    "id": "screen-148",
    "pageNumber": 148,
    "slug": "screen-148",
    "route": "/screens/screen-148",
    "title": "Bank Expenditure",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 144
  },
  {
    "id": "screen-149",
    "pageNumber": 149,
    "slug": "screen-149",
    "route": "/screens/screen-149",
    "title": "Salary Advance History",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 145
  },
  {
    "id": "screen-150",
    "pageNumber": 150,
    "slug": "screen-150",
    "route": "/screens/screen-150",
    "title": "Record Loan Repayment",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 146
  },
  {
    "id": "screen-151",
    "pageNumber": 151,
    "slug": "screen-151",
    "route": "/screens/screen-151",
    "title": "Financial Reports",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 147
  },
  {
    "id": "screen-152",
    "pageNumber": 152,
    "slug": "screen-152",
    "route": "/screens/screen-152",
    "title": "Review Client Receipt",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 148
  },
  {
    "id": "screen-153",
    "pageNumber": 153,
    "slug": "screen-153",
    "route": "/screens/screen-153",
    "title": "Review HR Office Request",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 149
  },
  {
    "id": "screen-154",
    "pageNumber": 154,
    "slug": "screen-154",
    "route": "/screens/screen-154",
    "title": "Cash & Bank",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 150
  },
  {
    "id": "screen-155",
    "pageNumber": 155,
    "slug": "screen-155",
    "route": "/screens/screen-155",
    "title": "Expenditure",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 151
  },
  {
    "id": "screen-156",
    "pageNumber": 156,
    "slug": "screen-156",
    "route": "/screens/screen-156",
    "title": "Client Receivables",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 152
  },
  {
    "id": "screen-157",
    "pageNumber": 157,
    "slug": "screen-157",
    "route": "/screens/screen-157",
    "title": "Vendor Payables",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 153
  },
  {
    "id": "screen-158",
    "pageNumber": 158,
    "slug": "screen-158",
    "route": "/screens/screen-158",
    "title": "Contractor Payments",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 154
  },
  {
    "id": "screen-159",
    "pageNumber": 159,
    "slug": "screen-159",
    "route": "/screens/screen-159",
    "title": "Internal Transfers",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 155
  },
  {
    "id": "screen-160",
    "pageNumber": 160,
    "slug": "screen-160",
    "route": "/screens/screen-160",
    "title": "Loan Receivables",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 156
  },
  {
    "id": "screen-161",
    "pageNumber": 161,
    "slug": "screen-161",
    "route": "/screens/screen-161",
    "title": "Salary Advances",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 157
  },
  {
    "id": "screen-162",
    "pageNumber": 162,
    "slug": "screen-162",
    "route": "/screens/screen-162",
    "title": "Bank Reconciliation",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 158
  },
  {
    "id": "screen-163",
    "pageNumber": 163,
    "slug": "screen-163",
    "route": "/screens/screen-163",
    "title": "Notifications",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 159
  },
  {
    "id": "screen-164",
    "pageNumber": 164,
    "slug": "screen-164",
    "route": "/screens/screen-164",
    "title": "Profile & Settings",
    "category": "Managing Director 1",
    "implemented": true,
    "catalogIndex": 160
  },
  {
    "id": "screen-165",
    "pageNumber": 165,
    "slug": "screen-165",
    "route": "/screens/screen-165",
    "title": "Notifications",
    "category": "Managing Director 2",
    "implemented": true,
    "catalogIndex": 161
  },
  {
    "id": "screen-166",
    "pageNumber": 166,
    "slug": "screen-166",
    "route": "/screens/screen-166",
    "title": "Notifications",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 162
  },
  {
    "id": "screen-167",
    "pageNumber": 167,
    "slug": "screen-167",
    "route": "/screens/screen-167",
    "title": "Profile & Settings",
    "category": "Accountant",
    "implemented": true,
    "catalogIndex": 163
  },
  {
    "id": "screen-168",
    "pageNumber": 168,
    "slug": "screen-168",
    "route": "/screens/screen-168",
    "title": "Notifications",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 164
  },
  {
    "id": "screen-169",
    "pageNumber": 169,
    "slug": "screen-169",
    "route": "/screens/screen-169",
    "title": "Profile & Settings",
    "category": "Project Head",
    "implemented": true,
    "catalogIndex": 165
  },
  {
    "id": "screen-170",
    "pageNumber": 170,
    "slug": "screen-170",
    "route": "/screens/screen-170",
    "title": "Notifications",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 166
  },
  {
    "id": "screen-171",
    "pageNumber": 171,
    "slug": "screen-171",
    "route": "/screens/screen-171",
    "title": "Profile & Settings",
    "category": "Site Supervisor",
    "implemented": true,
    "catalogIndex": 167
  },
  {
    "id": "screen-172",
    "pageNumber": 172,
    "slug": "screen-172",
    "route": "/screens/screen-172",
    "title": "Notifications",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 168
  },
  {
    "id": "screen-173",
    "pageNumber": 173,
    "slug": "screen-173",
    "route": "/screens/screen-173",
    "title": "Profile & Settings",
    "category": "Delivery Executive",
    "implemented": true,
    "catalogIndex": 169
  },
  {
    "id": "screen-174",
    "pageNumber": 174,
    "slug": "screen-174",
    "route": "/screens/screen-174",
    "title": "Notifications",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 170
  },
  {
    "id": "screen-175",
    "pageNumber": 175,
    "slug": "screen-175",
    "route": "/screens/screen-175",
    "title": "Profile & Settings",
    "category": "HR Administrator",
    "implemented": true,
    "catalogIndex": 171
  }
];
