import { z } from "zod";

export const createTemplateSchema = z.object({
  name: z
    .string({
      message: "Название должно быть строкой",
    })
    .min(1, "Название не может быть пустым")
    .max(255, "Название не может быть длиннее 255 символов"),
  description: z
    .string({
      message: "Описание должно быть строкой",
    })
    .optional(),
  template_file: z
    .instanceof(File, {
      message: "Шаблон должен быть файлом",
    })
    .refine(
      (file) =>
        file?.type === "application/zip" ||
        file?.type === "application/x-zip-compressed",
      "Файл должен быть ZIP архивом",
    )
    .refine(
      (file) => file?.size <= 10 * 1024 * 1024,
      "Файл должен быть меньше 10 Мб",
    ),
});

export type CreateTemplateSchema = z.infer<typeof createTemplateSchema>;
