import { HttpException } from "@/utils/httpException";
import { hash, verify } from "argon2";
import { prisma } from "@/configs/prisma";
import { UserService } from "@/services/user.service";
import {
  createSession,
  deleteSessionByRefreshToken,
  updateSession,
} from "@/utils/session.util";
import { generateTokenPair } from "@/utils/jwt.util";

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

    const tempSession = await createSession({
      userId: user.id,
      refreshToken: `temp_${Date.now()}`,
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
      expiresAt: getExpiresAt(),
    });

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId: tempSession.id,
    });

    await updateSession(tempSession.id, { refreshToken: tokens.refreshToken });
    
    return { user: tempSession.user, tokens };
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

    const tempSession = await createSession({
      userId: user.id,
      refreshToken: `temp_${Date.now()}`,
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
      expiresAt: getExpiresAt(),
    });

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId: tempSession.id,
    });

    await updateSession(tempSession.id, { refreshToken: tokens.refreshToken });

    return {
      user: tempSession.user,
      tokens,
    };
  }

  static async logout(refreshToken: string) {
    await deleteSessionByRefreshToken(refreshToken);
  }
}