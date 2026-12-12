export function formatINR(amount: number, compact = false): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (compact) {
    if (abs >= 10000000) {
      return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
    }
    if (abs >= 100000) {
      return `${sign}₹${(abs / 100000).toFixed(2)} L`;
    }
  }
  return `${sign}₹${abs.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: abs % 1 !== 0 ? 2 : 0,
  })}`;
}

export function getStatusBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (
    ["ONGOING", "ACTIVE", "APPROVED", "COMPLETED", "VERIFIED", "DELIVERED", "PAID", "PRESENT", "ACCEPTED", "IN_STOCK", "RUNNING", "CONVERTED", "ON_TRACK"].includes(s)
  ) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (
    ["PENDING", "PENDING_MD", "PENDING_APPROVAL", "PENDING_VERIFICATION", "IN_PROGRESS", "ON_HOLD", "LOW_STOCK", "WARM", "FOLLOW_UP", "UPCOMING", "AT_RISK", "HALF_DAY"].includes(s)
  ) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (
    ["REJECTED", "CANCELLED", "ABSENT", "INACTIVE", "SUSPENDED", "DISCREPANCY", "HOT", "DELAYED", "LOST", "REVERSED"].includes(s)
  ) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  if (["IN_TRANSIT", "DISPATCHED", "SENT", "ASSIGNED", "PLANNED", "CHECKED_IN", "AT_SITE"].includes(s)) {
    return "bg-sky-50 text-sky-700 border-sky-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export function humanizeStatus(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
