import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { getRoleDef, RoleDefinition } from "./roles";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rajavatar-business-360-enterprise-secret-key-2026-dev"
);

export const SESSION_COOKIE_NAME = "rb360_session";

export interface SessionPayload {
  userId: string;
  roleCode: string;
  empCode: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (typeof payload.userId === "string" && typeof payload.roleCode === "string") {
      return {
        userId: payload.userId,
        roleCode: payload.roleCode,
        empCode: String(payload.empCode || ""),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export interface AuthenticatedUser {
  id: string;
  empCode: string;
  name: string;
  username: string;
  email: string;
  mobile: string;
  roleCode: string;
  designation: string;
  department: string;
  status: string;
  avatarUrl: string | null;
  salaryMonthly: number;
  roleDef: RoleDefinition;
  projectIds: string[];
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      projectMembers: { select: { projectId: true } },
    },
  });

  if (!user || user.status === "SUSPENDED" || user.status === "INACTIVE") {
    return null;
  }

  return {
    id: user.id,
    empCode: user.empCode,
    name: user.name,
    username: user.username,
    email: user.email,
    mobile: user.mobile,
    roleCode: user.roleCode,
    designation: user.designation,
    department: user.department,
    status: user.status,
    avatarUrl: user.avatarUrl,
    salaryMonthly: user.salaryMonthly,
    roleDef: getRoleDef(user.roleCode),
    projectIds: user.projectMembers.map((pm) => pm.projectId),
  };
}

export function hasModuleAccess(user: AuthenticatedUser, moduleName: string): boolean {
  if (user.roleDef.isMd) return true;
  const mods = user.roleDef.permissions.modules;
  return mods.includes("*") || mods.includes(moduleName);
}

export async function logAudit(
  userId: string,
  action: string,
  entity: string,
  entityId: string | null,
  details: string
) {
  try {
    await prisma.auditLog.create({
      data: { userId, action, entity, entityId, details },
    });
  } catch {
    // non-fatal audit logging guard
  }
}
