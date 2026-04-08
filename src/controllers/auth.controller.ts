import { AuthService } from "@/services/auth.service";
import { HttpException } from "@/utils/httpException";
import type { Request, Response } from "express";

interface AuthenticatedRequest extends Request {
  user?: { id: string; role: string };
}
export class AuthController {
  static async register(req: Request, res: Response) {
    const { email, password, fullName, dateBirth } = req.body;

    const meta = {
      userAgent: req.get("User-Agent") || null,
      ipAddress: req.ip || null,
    };

    const { user, tokens } = await AuthService.register(
      email,
      password,
      fullName,
      dateBirth,
      meta,
    );

    res.status(201).json({
      message: "Пользователь успешно зарегистрирован",
      user,
      tokens,
    });
  }

  static async login(req: Request, res: Response) {
    const { email, password } = req.body;

    const meta = {
      userAgent: req.get("User-Agent") || null,
      ipAddress: req.ip || null,
    };

    const { user, tokens } = await AuthService.login(email, password, meta);

    res.json({
      message: "Успешный вход в приложение",
      user,
      tokens,
    });
  }

  static async logout(req: AuthenticatedRequest, res: Response) {
    const refreshToken = req.body.refreshToken;

    if (!refreshToken) {
      throw new HttpException(400, "Refresh token не предоставлен");
    }
    await AuthService.logout(refreshToken);

    res.json({ message: "Вы успешно вышли" });
  }
}