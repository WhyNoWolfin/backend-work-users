import z from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]),

  APP_NAME: z.string().default("backend-work-users"),
  APP_URL: z.string().default("http://localhost:3000"),
  CORS_ORIGIN: z.string().default("*"),

  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"), // Не используется, но оставим
  JWT_REFRESH_SECRET: z.string().min(1, "JWT_REFRESH_SECRET is required"), // Не используется
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),

  LOG_LEVEL: z.string().default("info"),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(9000), // 15 минут
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000), // 15 минут
  AUTH_RATE_LIMIT_MAX: z.coerce.number().default(5),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  parsed.error.issues.forEach((issue) => {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  });
  process.exit(1);
}

export const env = parsed.data;