import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

export const followUpSchema = z.object({
  description: z.string().min(2, validationMessages.required),
  registeredAt: z.string().optional()
});
