import { HttpException } from "@/utils/httpException";
import { hash, verify } from "argon2";
import { prisma } from "@/configs/prisma";
import { UserService } from "@/services/user.service";
import {
  createSession,
  deleteSessionByRefreshToken,
  updateSession,
  deleteAllUserSessions
} from "@/utils/session.util";
import { generateTokenPair, verifyRefreshToken } from "@/utils/jwt.util";

const getExpiresAt = () => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  return expiresAt;
};

interface RequestMeta {
  userAgent?: string | null;
  ipAddress?: string | null;
}

export class AuthService {
  static async register(
    email: string,
    password: string,
    fullName: string,
    dateBirth: string,
    meta: RequestMeta,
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

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const finalSession = await createSession({
      userId: user.id,
      refreshToken: tokens.refreshToken,
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
      expiresAt: getExpiresAt(),
    });


    return { user: finalSession.user, tokens };
  }

  static async login(email: string, password: string, meta: RequestMeta) {
    const user = await UserService.findUserByEmail(email);

    if (!user || !(await verify(user.password, password))) {
      throw new HttpException(401, "Неправильный email или пароль");
    }

    if (user.status !== "ACTIVE") {
      const statusMessages: Record<string, string> = {
        INACTIVE: "Аккаунт заблокирован",
      };
      throw new HttpException(
        403,
        statusMessages[user.status] ?? "Аккаунт не доступен",
      );
    }

    await deleteAllUserSessions(user.id);

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const finalSession = await createSession({
      userId: user.id,
      refreshToken: tokens.refreshToken,
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
      expiresAt: getExpiresAt(),
    });

    return {
      user: finalSession.user,
      tokens,
    };
  }

  static async refreshTokens(refreshToken: string) {
    let decoded: {
      userId: string;
      email: string;
      role: string;
    };

    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new HttpException(401, "Невалидный refresh token");
    }

    const session = await prisma.session.findUnique({
      where: { refreshToken },
    });

    if (!session) {
      throw new HttpException(401, "Сессия не найдена или уже использована");
    }

    if (session.expiresAt < new Date()) {
      await deleteSessionByRefreshToken(refreshToken);
      throw new HttpException(401, "Сессия истекла");
    }

    if (session.expiresAt < new Date()) {
      await deleteSessionByRefreshToken(refreshToken);
      throw new HttpException(401, "Сессия истекла");
    }

    const user = await UserService.findUserById(session.userId);

    if (!user) {
      throw new HttpException(404, "Пользователь не найден");
    }

    if (user.status !== "ACTIVE") {
      const statusMessages: Record<string, string> = {
        INACTIVE: "Аккаунт заблокирован",
      };
      throw new HttpException(
        403,
        statusMessages[user.status] ?? "Аккаунт не доступен",
      );
    }

    const newTokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    await updateSession(session.id, {
      refreshToken: newTokens.refreshToken,
      expiresAt: getExpiresAt(),
    });

    return newTokens;
  }

  static async logout(refreshToken: string) {
    try {
      verifyRefreshToken(refreshToken);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(401, "Невалидный refresh token");
    }

    await deleteSessionByRefreshToken(refreshToken);
  }
}