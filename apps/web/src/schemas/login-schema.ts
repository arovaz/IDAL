import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const PASSWORD_MIN_LENGTH: number = 6;

export const loginSchema = z.object({
  email: z.string().email(validationMessages.email),
  password: z.string().min(PASSWORD_MIN_LENGTH, validationMessages.password)
});
