import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signSession, SESSION_COOKIE_NAME, logAudit } from "@/lib/auth";
import { getRoleDef } from "@/lib/roles";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, password, selectedRole } = body as {
      identifier?: string;
      password?: string;
      selectedRole?: string;
    };

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Username/Email/Mobile and password are required." },
        { status: 400 }
      );
    }

    const cleanId = identifier.trim();
    const lowerId = cleanId.toLowerCase();
    const upperId = cleanId.toUpperCase();

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: cleanId },
          { username: lowerId },
          { email: cleanId },
          { email: lowerId },
          { mobile: cleanId },
          { empCode: cleanId },
          { empCode: upperId },
        ],
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    if (user.status === "SUSPENDED" || user.status === "INACTIVE") {
      return NextResponse.json(
        { error: "Your account is currently suspended or inactive. Contact HR or MD." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    // Strict backend role validation: never grant permissions from client-selected role
    if (selectedRole && selectedRole !== user.roleCode) {
      const assignedDef = getRoleDef(user.roleCode);
      return NextResponse.json(
        {
          error: `Role mismatch: This account is assigned to "${assignedDef.name}", not the selected role.`,
        },
        { status: 403 }
      );
    }

    const token = await signSession({
      userId: user.id,
      roleCode: user.roleCode,
      empCode: user.empCode,
    });

    void logAudit(user.id, "LOGIN", "User", user.id, `Logged in as ${user.roleCode}`).catch(() => null);

    const roleDef = getRoleDef(user.roleCode);
    const res = NextResponse.json({
      user: {
        id: user.id,
        empCode: user.empCode,
        name: user.name,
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
    console.error("Login error:", err);
    const detail = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Authentication failed: ${detail}` },
      { status: 500 }
    );
  }
}
