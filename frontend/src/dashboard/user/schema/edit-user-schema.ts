import * as z from "zod";
import { RoleName, ROLES } from "@/api/const";

export const availableRoles = Object.keys(ROLES) as [RoleName, ...RoleName[]];

export const editUserSchema = z.object({
  id: z.string({
    message: "Идентификатор должен быть строкой",
  }),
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
});

export type EditUserSchema = z.infer<typeof editUserSchema>;
