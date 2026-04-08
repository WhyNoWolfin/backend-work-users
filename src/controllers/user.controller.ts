import { UserService } from "@/services/user.service";
import { HttpException } from "@/utils/httpException";
import type { Response } from "express";
import type { AuthenticatedRequest } from "@/interfaces";
import { toggleUserStatusSchema } from "@/dto";

export class UserController {
  // Используем AuthenticatedRequest для getUserById
  static async getUserById(req: AuthenticatedRequest, res: Response) {
    // Извлекаем userId из аутентифицированного запроса (например, из JWT токена)
    const userId = req.user?.id;
    // Извлекаем targetId из параметров пути
    const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!userId) {
      throw new HttpException(401, "Пользователь не аутентифицирован");
    }

    if (!targetId) {
      throw new HttpException(400, "ID целевого пользователя не предоставлен");
    }

    const user = await UserService.getUserById(userId, targetId);
    res.json(user);
  }

  // Используем AuthenticatedRequest для getAllUsers
  static async getAllUsers(req: AuthenticatedRequest, res: Response) {
    const userId = req.user?.id;

    if (!userId) {
      throw new HttpException(401, "Пользователь не аутентифицирован");
    }

    // Предполагается, что UserService.getAllUsers проверяет права администратора
    const users = await UserService.getAllUsers(userId);
    res.json(users);
  }

  // Используем AuthenticatedRequest для toggleUserStatus
  static async toggleUserStatus(req: AuthenticatedRequest, res: Response) {
    // Извлекаем userId из аутентифицированного запроса
    const userId = req.user?.id;
    // Извлекаем targetId из параметров пути
    const targetId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!userId) {
      throw new HttpException(401, "Пользователь не аутентифицирован");
    }
    if (!targetId) {
      throw new HttpException(400, "ID целевого пользователя не предоставлен");
    }

    const parsed = toggleUserStatusSchema.safeParse(req.body);
    
    if (!parsed.success) {
      throw new HttpException(400, parsed.error.errors.map(e => e.message).join(", "));
    }

    const { status } = parsed.data;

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
