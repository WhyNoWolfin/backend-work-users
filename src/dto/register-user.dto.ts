import { z } from "zod";

export const registerUserSchema = z.object({
  email: z
    .string()
    .min(1, "Email обязателен")
    .email("Неверный формат email"),
  password: z
    .string()
    .min(8, "Пароль должен содержать минимум 8 символов")
    .max(72, "Пароль не должен превышать 72 символа"),
  fullName: z
    .string()
    .min(1, "Имя обязательно")
    .max(100, "Имя не должно превышать 100 символов"),
  dateBirth: z
    .string()
    .min(1, "Дата рождения обязательна")
    .refine((val) => !isNaN(Date.parse(val)), "Неверный формат даты")
    .refine((val) => {
      const birthDate = new Date(val);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 18;
    }, "Вам должно быть минимум 18 лет"),
});

export type RegisterUserDto = z.infer<typeof registerUserSchema>;
