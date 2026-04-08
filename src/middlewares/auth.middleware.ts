// auth.middleware
import type { Request, Response, NextFunction } from "express";
import { HttpException } from "@/utils/httpException";
import { verifyAccessToken } from "@/utils/jwt.util";
import { prisma } from "@/configs/prisma"; // Добавляем импорт prisma

interface AuthenticatedRequest extends Request {
  user?: { id: string; role: string; sessionId: string }; // Добавляем sessionId
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    throw new HttpException(401, "Токен не предоставлен");
  }

  try {
    // Проверяем JWT access token (stateless)
    const decoded = await verifyAccessToken(token);
    
    // ДОБАВЛЯЕМ: Проверяем, существует ли сессия в БД
    const session = await prisma.session.findFirst({
      where: {
        id: decoded.sessionId, // Предполагается, что sessionId хранится в JWT
        userId: decoded.userId,
        expiresAt: { gt: new Date() }, // Не истек срок действия
      },
      select: {
        id: true,
        userId: true,
        user: {
          select: {
            id: true,
            role: true,
            status: true,
          }
        }
      }
    });

    if (!session) {
      throw new HttpException(401, "Сессия недействительна или истекла");
    }

    // Дополнительная проверка статуса пользователя
    if (session.user.status !== "ACTIVE") {
      throw new HttpException(401, "Аккаунт пользователя неактивен");
    }

    req.user = { 
      id: session.user.id, 
      role: session.user.role,
      sessionId: session.id // Для возможного дальнейшего использования
    };
    next();
  } catch (error) {
    if (error instanceof HttpException) {
      throw error;
    }
    throw new HttpException(401, "Невалидный или просроченный access token");
  }
};