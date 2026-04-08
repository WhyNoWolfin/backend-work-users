import { UserService } from "@/services/user.service";
import { HttpException } from "@/utils/httpException";
import type { Request, Response } from "express";

interface AuthenticatedRequest extends Request {
  user?: { id: string; role: string };
}

export class UserController {
  static async getUserById(req: AuthenticatedRequest, res: Response) {
    const userId = req.user?.id;
    const targetId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!userId) {
      throw new HttpException(401, "Пользователь не аутентифицирован");
    }

    if (!targetId) {
      throw new HttpException(400, "ID целевого пользователя не предоставлен");
    }

    const user = await UserService.getUserById(userId, targetId);
    res.json(user);
  }

  static async getAllUsers(req: AuthenticatedRequest, res: Response) {
    const userId = req.user?.id;

    if (!userId) {
      throw new HttpException(401, "Пользователь не аутентифицирован");
    }

    const users = await UserService.getAllUsers(userId);
    res.json(users);
  }

  static async toggleUserStatus(req: AuthenticatedRequest, res: Response) {
    const userId = req.user?.id;
    const targetId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;
    const { status } = req.body;

    if (!userId) {
      throw new HttpException(401, "Пользователь не аутентифицирован");
    }
    if (!targetId) {
      throw new HttpException(400, "ID целевого пользователя не предоставлен");
    }
    if (status !== "ACTIVE" && status !== "INACTIVE") {
      throw new HttpException(
        400,
        "Неверный статус. Разрешены: ACTIVE, INACTIVE",
      );
    }

    const updatedUser = await UserService.toggleUserStatus(
      userId,
      targetId,
      status,
    );
    res.json({
      message: `Статус пользователя обновлён на ${status}`,
      user: updatedUser,
    });
  }
}
