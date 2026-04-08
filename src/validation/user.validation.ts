import zod from "zod";

export const getUserByIdSchema = zod.object({
    params: zod.object({
        id: zod.string().uuid("ID должен быть валидным UUID")
    })
})

export const toggleUserStatusSchema = zod.object({
  params: zod.object({
    id: zod.string().uuid("ID должен быть валидным UUID"),
  }),
  body: zod.object({
    status: zod.enum(["ACTIVE", "INACTIVE"], {
      errorMap: () => ({ message: "Статус должен быть ACTIVE или INACTIVE" }),
    }),
  }),
});

export const getAllUsersSchema = zod.object({
  query: zod.object({
    page: zod.string().optional().default("1").transform(Number),
    limit: zod.string().optional().default("10").transform(Number),
  }).optional(),
});