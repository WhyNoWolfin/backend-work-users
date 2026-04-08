import { HttpException } from "@/utils/httpException";
import { hash, verify } from "argon2";
import { randomBytes } from "crypto";
import { prisma } from "@/configs/prisma";
import { UserService } from "@/services/user.service";

export class AuthService {
  static async register(
    email: string,
    password: string,
    fullName: string,
    dateBirth: string,
  ) {
    const existing = await UserService.findUserByEmail(email);
    if (existing) {
      throw new HttpException(409, "Такой email уже зарегистрирован");
    }

    const hashedPassword = await hash(password);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        dateBirth: new Date(dateBirth),
      },
    });

    return { user };
  }

  static async login(email: string, password: string) {
    const user = await UserService.findUserByEmail(email);

    if (!user || !(await verify(user.password, password))) {
      throw new HttpException(401, "Неправильный email или пароль");
    }

    const token = randomBytes(32).toString("hex");

    await prisma.session.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 часа
      },
    });

    return { user, token };
  }

  static async logout(token: string) {
    const deletedSession = await prisma.session.delete({
      where: { token },
    });

    if (!deletedSession) {
      throw new HttpException(404, "Сессия не найдена");
    }

    return { message: "Вы успешно вышли" };
  }

  static async validateSession(token: string) {
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new HttpException(401, "Сессия истекла или недействительна");
    }

    return session.user;
  }
}