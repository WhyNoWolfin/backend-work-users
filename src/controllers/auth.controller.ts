import { AuthService } from "@/services/auth.service";
import { HttpException } from "@/utils/httpException";
import type { Request, Response } from "express";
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

  static async refresh(req: Request, res: Response) {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new HttpException(400, "Refresh token не предоставлен");
    }

    try {
      const tokens = await AuthService.refreshTokens(refreshToken);

      res.json({
        message: "Токены успешно обновлены",
        tokens, // { accessToken, refreshToken }
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(500, "Ошибка при обновлении токенов");
    }
  }

  static async logout(req: Request, res: Response) {
    const refreshToken = req.body.refreshToken;

    if (!refreshToken) {
      throw new HttpException(400, "Refresh token не предоставлен");
    }

    await AuthService.logout(refreshToken);

    res.json({ message: "Вы успешно вышли" });
  }
}
