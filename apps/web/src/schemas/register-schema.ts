import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const PASSWORD_MIN_LENGTH: number = 6;
const NAME_MIN_LENGTH: number = 2;

export const registerSchema = z.object({
  email: z.string().email(validationMessages.email),
  password: z.string().min(PASSWORD_MIN_LENGTH, validationMessages.password),
  fullName: z.string().min(NAME_MIN_LENGTH, validationMessages.name),
  title: z.string().optional()
});
