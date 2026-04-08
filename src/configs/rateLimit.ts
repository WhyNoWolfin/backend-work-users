// configs/rateLimit.ts
import rateLimit from "express-rate-limit";
import { env } from "./env";

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS, // 15 минут по умолчанию
  max: env.RATE_LIMIT_MAX, // 100 запросов за окно
  message: {
    error: "Слишком много запросов с этого IP, попробуйте позже.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // 5 попыток входа
  message: {
    error: "Слишком много попыток входа с этого IP, попробуйте позже.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false, // Также ограничиваем успешные попытки
  skipFailedRequests: false, // Ограничиваем и неудачные
});