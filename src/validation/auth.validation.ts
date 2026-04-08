import zod from "zod";

export const registerSchema = zod.object({
  body: zod.object({
    email: zod.string().email("Некорректный формат email"),
    password: zod
      .string()
      .min(6, "Пароль должен содержать минимум 6 символов")
      .max(100, "Пароль слишком длинный"),
    fullName: zod
      .string()
      .min(2, "ФИО должно содержать минимум 2 символа")
      .max(100, "ФИО слишком длинное"),
    dateBirth: zod
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "Дата рождения должна быть в формате YYYY-MM-DD",
      )
      .refine(
        (val) => {
          const date = new Date(val);
          return !isNaN(date.getTime());
        },
        { message: "Некорректная дата рождения" },
      )
      .refine(
        (val) => {
          const birthDate = new Date(val);
          const today = new Date();
          const age = today.getFullYear() - birthDate.getFullYear();
          return age >= 13 && age <= 200;
        },
        { message: "Возраст должен быть от 13" },
      ),
  }),
});

export const loginSchema = zod.object({
  body: zod.object({
    email: zod.string().email("Некорректный формат email"),
    password: zod.string().min(6, "Пароль обязателен"),
  }),
});

export const logoutSchema = zod.object({
  body: zod.object({
    refreshToken: zod.string().min(1, "Refresh token обязателен"),
  }),
});

export const refreshSchema = zod.object({
  body: zod.object({
    refreshToken: zod.string().min(1, "Refresh token обязателен"),
  }),
});