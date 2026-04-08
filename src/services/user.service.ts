import { prisma } from "@/configs/prisma";
import { HttpException } from "@/utils/httpException";

export class UserService {

  // Приватный метод для проверки прав доступа
  private static async checkPermission(userId: string, targetId: string, action: 'view' | 'modify'): Promise<void> {
    if (userId === targetId) {
      // Пользователь сам к себе обращается - разрешено
      return;
    }

    // Проверяем, является ли запрашивающий администратором
    const requestingUser = await this.findUserById(userId); // Используем публичный метод для получения данных о запрашивающем
    if (!requestingUser || requestingUser.role !== "ADMIN") {
      let errorMessage = "Недостаточно прав";
      if (action === 'view') {
        errorMessage += " для просмотра другого пользователя";
      } else if (action === 'modify') {
        errorMessage += " для изменения другого пользователя";
      }
      throw new HttpException(403, errorMessage);
    }
    // Если админ - проверка пройдена
  }

  static async getUserById(userId: string, targetId: string) {
    // Проверяем права доступа (действие - 'view')
    await this.checkPermission(userId, targetId, 'view');

    const user = await this.findUserById(targetId); // Используем публичный метод для получения данных цели

    if (!user) {
      throw new HttpException(404, "Пользователь не найден");
    }

    return user;
  }

  static async getAllUsers(requestingUserId: string) {
    const requestingUser = await this.findUserById(requestingUserId);

    if (!requestingUser || requestingUser.role !== "ADMIN") {
      throw new HttpException(403, "Недостаточно прав для просмотра списка пользователей");
    }

    // Получаем список пользователей, исключая чувствительные данные
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return users;
  }

  static async toggleUserStatus(
    userId: string,
    targetId: string,
    newStatus: "ACTIVE" | "INACTIVE",
  ) {
    // Проверяем права доступа (действие - 'modify')
    await this.checkPermission(userId, targetId, 'modify');

    const user = await this.findUserById(targetId); // Используем публичный метод для получения данных цели

    if (!user) {
      throw new HttpException(404, "Пользователь не найден");
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetId },
      data: { status: newStatus },
      // Повторно используем селектор из findUserById, если он одинаковый
      // или определить его отдельно, если нужна гибкость
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  // Эти методы остаются публичными, если они нужны в других местах
  static async findUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  // Публичный метод для получения данных пользователя с ограниченным select
  static async findUserById(id: string) {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}