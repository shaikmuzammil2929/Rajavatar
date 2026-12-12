import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string {
  const envUrl = process.env.DATABASE_URL;
  if (envUrl && (envUrl.startsWith("postgres://") || envUrl.startsWith("postgresql://"))) {
    return envUrl;
  }

  const bundledDb = path.resolve(process.cwd(), "prisma", "dev.db");

  // On Vercel or read-only serverless environments, atomically copy bundled dev.db to writable /tmp/dev.db
  if (process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpDb = "/tmp/dev.db";
    if (!fs.existsSync(tmpDb) && fs.existsSync(bundledDb)) {
      const tmpPart = `/tmp/dev.db.${process.pid}.${Date.now()}`;
      try {
        fs.copyFileSync(bundledDb, tmpPart);
        fs.renameSync(tmpPart, tmpDb);
      } catch {
        if (!fs.existsSync(tmpDb)) {
          fs.copyFileSync(bundledDb, tmpDb);
        }
      }
    }
    return `file:${tmpDb}`;
  }

  return `file:${bundledDb.replace(/\\/g, "/")}`;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolveDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
