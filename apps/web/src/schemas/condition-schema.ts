import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const TITLE_MIN_LENGTH: number = 2;

export const conditionSchema = z.object({
  enterpriseId: z.string().min(1, validationMessages.select),
  title: z.string().min(TITLE_MIN_LENGTH, validationMessages.name),
  description: z.string().optional(),
  deadline: z.string().optional(),
  cycle: z.string().optional(),
  startDate: z.string().optional(),
  notes: z.string().optional(),
  type: z.string().optional(),
  phase: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["active", "completed", "inactive"]).optional(),
  deliveryType: z.string().optional(),
  theme: z.string().optional(),
  category: z.string().optional()
});
