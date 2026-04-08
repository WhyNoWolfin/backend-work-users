import type { Request, Response, NextFunction } from "express";
import { AuthService } from "@/services/auth.service";
import { HttpException } from "@/utils/httpException";

interface AuthenticatedRequest extends Request {
  user?: { id: string; role: string };
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    throw new HttpException(401, "Токен не предоставлен");
  }

  try {
    const user = await AuthService.validateSession(token);
    req.user = { id: user.id, role: user.role }; // Добавляем информацию о пользователе в request
    next();
  } catch (error) {
    if (error instanceof HttpException) {
      throw error;
    }
    throw new HttpException(401, "Невалидный или просроченный токен");
  }
};