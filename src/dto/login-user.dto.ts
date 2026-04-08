import { z } from "zod";

export const loginUserSchema = z.object({
  email: z
    .string()
    .min(1, "Email обязателен")
    .email("Неверный формат email"),
  password: z
    .string()
    .min(1, "Пароль обязателен"),
});

export type LoginUserDto = z.infer<typeof loginUserSchema>;
