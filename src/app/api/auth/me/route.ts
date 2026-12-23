import { NextResponse } from "next/server";
import { getSessionUser, hashPassword, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ user });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json({ error: "Session verification failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { name, email, mobile, currentPassword, newPassword } = body as {
      name?: string;
      email?: string;
      mobile?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const data: Record<string, string> = {};

    if (typeof name === "string" && name.trim().length >= 2) {
      data.name = name.trim();
    }
    if (typeof email === "string" && email.trim().includes("@")) {
      data.email = email.trim();
    }
    if (typeof mobile === "string" && mobile.trim().length >= 8) {
      data.mobile = mobile.trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Current password is required" }, { status: 400 });
      }
      const valid = await verifyPassword(currentPassword, dbUser.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ error: "New password must be at least 6 characters" }, { status: 400 });
      }
      data.passwordHash = await hashPassword(newPassword);
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No valid changes provided" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data,
    });

    const updated = await getSessionUser();
    return NextResponse.json({ user: updated, message: newPassword ? "Password updated successfully." : "Profile updated successfully." });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
