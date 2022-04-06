import * as z from "zod";

export const resetPasswordSchema = z
  .object({
    id: z.string({
      message: "Идентификатор должен быть строкой",
    }),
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

export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
