import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signSession, SESSION_COOKIE_NAME, logAudit } from "@/lib/auth";
import { getRoleDef } from "@/lib/roles";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, roleCode } = body as { email?: string; roleCode?: string };

    let user = null;
    if (email) {
      user = await prisma.user.findFirst({
        where: { email: email.trim().toLowerCase() },
      });
    } else if (roleCode) {
      user = await prisma.user.findFirst({
        where: { roleCode, status: "ACTIVE" },
        orderBy: { empCode: "asc" },
      });
    }

    if (!user) {
      return NextResponse.json(
        { error: "No active Rajavatar Constructions account found for this Google account." },
        { status: 401 }
      );
    }

    if (user.status === "SUSPENDED" || user.status === "INACTIVE") {
      return NextResponse.json(
        { error: "Your account is currently suspended or inactive. Contact HR or MD." },
        { status: 403 }
      );
    }

    const token = await signSession({
      userId: user.id,
      roleCode: user.roleCode,
      empCode: user.empCode,
    });

    await logAudit(user.id, "LOGIN", "User", user.id, `Signed in via Google as ${user.roleCode}`);

    const roleDef = getRoleDef(user.roleCode);
    const res = NextResponse.json({
      user: {
        id: user.id,
        empCode: user.empCode,
        name: user.name,
        email: user.email,
        roleCode: user.roleCode,
        designation: user.designation,
        defaultRoute: roleDef.defaultRoute,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.url.startsWith("https://"),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Google auth error:", err);
    return NextResponse.json({ error: "Google authentication failed." }, { status: 500 });
  }
}

export async function GET() {
  const users = await prisma.user.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      name: true,
      email: true,
      roleCode: true,
      designation: true,
    },
    orderBy: { empCode: "asc" },
  });
  return NextResponse.json({ accounts: users });
}
