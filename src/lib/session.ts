import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rajavatar-business-360-enterprise-secret-key-2026-dev"
);

export const SESSION_COOKIE_NAME = "rb360_session";

export interface SessionPayload {
  userId: string;
  roleCode: string;
  empCode: string;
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
