import * as z from "zod";
import { availableRoles } from "./edit-user-schema";

export const createUserSchema = z
  .object({
    name: z
      .string({
        message: "Имя должно быть строкой",
      })
      .min(2, "Имя должно быть не менее 2 символов"),
    email: z
      .string({
        message: "Электронная почта должна быть строкой",
      })
      .email("Неверный формат электронной почты"),
    roles: z
      .array(z.enum(availableRoles), {
        message: "Необходимо выбрать хотя бы одну роль",
      })
      .min(1, "Необходимо выбрать хотя бы одну роль"),
    usingGeneratedPassword: z
      .boolean({
        message: "Должно быть булеаново значение",
      })
      .default(false)
      .optional(),
    password: z
      .string({
        message: "Пароль должен быть строкой",
      })
      .min(6, "Пароль должен быть не менее 6 символов"),
    confirmPassword: z.string({
      message: "Пароль должен быть строкой",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export type CreateUserSchema = z.infer<typeof createUserSchema>;
