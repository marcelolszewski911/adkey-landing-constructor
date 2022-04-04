import { z } from "zod";

export const editTemplateSchema = z.object({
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
    .max(512, "Описание не может быть длиннее 512 символов")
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
    )
    .optional(),
});

export type EditTemplateSchema = z.infer<typeof editTemplateSchema>;
