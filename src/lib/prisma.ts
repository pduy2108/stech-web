import { PrismaClient } from "@prisma/client";

// Tái sử dụng 1 kết nối trong môi trường dev (tránh mở quá nhiều kết nối khi hot-reload)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
