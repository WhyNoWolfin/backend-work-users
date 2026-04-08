import { prisma } from "@/configs/prisma";
import { HttpException } from "@/utils/httpException";

export const databaseCheck = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    console.error("Database health check failed:", err);
    throw new HttpException(500, "Database connection failed");
  }
};