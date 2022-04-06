import { createUserSchema } from "./create-user-schema";
import { editUserSchema } from "./edit-user-schema";
import { resetPasswordSchema } from "./password-reset-schema";

export const userSchemas = {
  createUserSchema,
  editUserSchema,
  resetPasswordSchema,
};

export type { CreateUserSchema } from "./create-user-schema";
export type { EditUserSchema } from "./edit-user-schema";
export type { ResetPasswordSchema } from "./password-reset-schema";
