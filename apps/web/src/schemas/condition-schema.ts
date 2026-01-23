import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const TITLE_MIN_LENGTH: number = 2;

export const conditionSchema = z.object({
  enterpriseId: z.string().min(1, validationMessages.select),
  title: z.string().min(TITLE_MIN_LENGTH, validationMessages.name),
  description: z.string().optional(),
  phase: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["active", "completed", "inactive"]).optional()
});
