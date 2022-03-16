import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({
      message: "Электроання почта должна быть строкой",
    })
    .email("Электронная почта невалидна"),
  password: z
    .string({
      message: "Пароль должен быть строкой",
    })
    .min(6, "Пароль должен содержать не менее 6 символов"),
});
