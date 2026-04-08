import { prisma } from "@/configs/prisma";
import type {
  CreateSessionData,
  UpdateSessionData,
} from "@/types/session.type";
import { HttpException } from "./httpException";

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  dateBirth: true,
  role: true,
  status: true,
};

export const createSession = async (data: CreateSessionData) => {
  return await prisma.session.create({
    data,
    include: { user: { select: userSelect } },
  });
};

export const updateSession = async (
  sessionId: string,
  data: UpdateSessionData,
) => {
  return await prisma.session.update({
    where: { id: sessionId },
    data,
    include: { user: { select: userSelect } },
  });
};

export const deleteSessionByRefreshToken = async (refreshToken: string) => {
  const result = await prisma.session.deleteMany({
    where: { refreshToken },
  });

  if (result.count === 0) {
    throw new HttpException(404, "Сессия не найдена");
  }

  return result;
};

export const deleteAllUserSessions = async (userId: string) => {
  await prisma.session.deleteMany({
    where: { userId },
  });
};