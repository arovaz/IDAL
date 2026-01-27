import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const NAME_MIN_LENGTH: number = 2;

export const parameterSchema = z.object({
  name: z.string().min(NAME_MIN_LENGTH, validationMessages.name),
  className: z.string().optional(),
  value: z.string().optional(),
  unit: z.string().optional(),
  sign: z.string().optional(),
  condition: z.string().optional(),
  conditionValue: z.string().optional()
});
