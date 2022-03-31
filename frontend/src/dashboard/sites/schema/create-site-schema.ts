import { z } from "zod";

export const createSiteSchema = z.object({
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
  template_id: z
    .number({
      message: "Необходимо выбрать шаблон",
    })
    .min(1, "Необходимо выбрать шаблон"),
  tags: z.array(z.number()).max(10, "Максимальное количество тегов - 10"),
});

export type CreateSiteSchema = z.infer<typeof createSiteSchema>;
