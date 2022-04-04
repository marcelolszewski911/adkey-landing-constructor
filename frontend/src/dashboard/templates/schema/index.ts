import { createTemplateSchema } from "./create-template-schema";
import { editTemplateSchema } from "./edit-template-schema";

export const templateSchemas = {
  createTemplateSchema,
  editTemplateSchema,
};

export type { CreateTemplateSchema } from "./create-template-schema";
export type { EditTemplateSchema } from "./edit-template-schema";
