import { z } from "zod";

export const toggleUserStatusSchema = z.object({
  status: z
    .enum(["ACTIVE", "INACTIVE"], {
      errorMap: () => ({ message: "Неверный статус. Разрешены: ACTIVE, INACTIVE" }),
    }),
});

export type ToggleUserStatusDto = z.infer<typeof toggleUserStatusSchema>;
