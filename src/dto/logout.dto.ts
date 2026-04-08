import { z } from "zod";

export const logoutSchema = z.object({
  token: z
    .string()
    .min(1, "Токен обязателен"),
});

export type LogoutDto = z.infer<typeof logoutSchema>;
