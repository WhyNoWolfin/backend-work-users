import { prisma } from "@/configs/prisma";
import { HttpException } from "@/utils/httpException";

export class UserService {

  private static async checkPermission(userId: string, targetId: string, action: 'view' | 'modify'): Promise<void> {
    if (userId === targetId) {
      return;
    }

    const requestingUser = await this.findUserById(userId);
    if (!requestingUser || requestingUser.role !== "ADMIN") {
      let errorMessage = "Недостаточно прав";
      if (action === 'view') {
        errorMessage += " для просмотра другого пользователя";
      } else if (action === 'modify') {
        errorMessage += " для изменения другого пользователя";
      }
      throw new HttpException(403, errorMessage);
    }
  }

  static async getUserById(userId: string, targetId: string) {
    await this.checkPermission(userId, targetId, 'view');

    const user = await this.findUserById(targetId);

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
    await this.checkPermission(userId, targetId, 'modify');

    const user = await this.findUserById(targetId);

    if (!user) {
      throw new HttpException(404, "Пользователь не найден");
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetId },
      data: { status: newStatus },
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

  static async findUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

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