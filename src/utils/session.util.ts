import { prisma } from "@/configs/prisma";
import type { CreateSessionData, UpdateSessionData } from "@/types/session.type";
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
  data: UpdateSessionData
) => {
  return await prisma.session.update({
    where: { id: sessionId },
    data,
    include: { user: { select: userSelect } },
  });
};

export const deleteSessionByRefreshToken = async (refreshToken: string) => {
  const session = await prisma.session.findUnique({
    where: { refreshToken },
  });

  if (!session) {
    throw new HttpException(404, "Сессия не найдена");
  }

  return await prisma.session.delete({
    where: { refreshToken },
  });
};