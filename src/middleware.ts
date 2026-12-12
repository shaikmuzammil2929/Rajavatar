import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/session";
import { getRoleDef } from "@/lib/roles";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/projects",
  "/approvals",
  "/finance",
  "/procurement",
  "/employees",
  "/reports",
  "/tasks",
  "/more",
  "/profile",
  "/notifications",
  "/documents",
  "/site-updates",
  "/deliveries",
  "/crm",
  "/marketing",
  "/fleet",
  "/contractor",
  "/operations",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Redirect authenticated users away from /login
  if (pathname === "/login" && session) {
    const roleDef = getRoleDef(session.roleCode);
    return NextResponse.redirect(new URL(roleDef.defaultRoute, req.url));
  }

  // Protect authenticated routes
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
  if (isProtected && !session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/projects/:path*",
    "/approvals/:path*",
    "/finance/:path*",
    "/procurement/:path*",
    "/employees/:path*",
    "/reports/:path*",
    "/tasks/:path*",
    "/more/:path*",
    "/profile/:path*",
    "/notifications/:path*",
    "/documents/:path*",
    "/site-updates/:path*",
    "/deliveries/:path*",
    "/crm/:path*",
    "/marketing/:path*",
    "/fleet/:path*",
    "/contractor/:path*",
    "/operations/:path*",
  ],
};
