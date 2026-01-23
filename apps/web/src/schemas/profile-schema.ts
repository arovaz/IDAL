import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const NAME_MIN_LENGTH: number = 2;

export const profileSchema = z.object({
  fullName: z.string().min(NAME_MIN_LENGTH, validationMessages.name),
  title: z.string().optional()
});
