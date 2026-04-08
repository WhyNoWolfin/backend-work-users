import type { Request, Response, NextFunction } from "express";
import { HttpException } from "@/utils/httpException";
import { extractTokenFromHeader, verifyAccessToken } from "@/utils/jwt.util";

interface AuthenticatedRequest extends Request {
  user?: { id: string; role: string };
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const token = extractTokenFromHeader(req.headers.authorization);

  if (!token) {
    throw new HttpException(401, "Токен не предоставлен");
  }

  try {
    const decoded = verifyAccessToken(token);

    req.user = {
      id: decoded.userId,
      role: decoded.role,
    };
    next();
  } catch (error) {
    if (error instanceof HttpException) {
      throw error;
    }
    throw new HttpException(401, "Невалидный или просроченный access token");
  }
};