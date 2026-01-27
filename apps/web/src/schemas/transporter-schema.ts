import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const NAME_MIN_LENGTH: number = 2;

export const transporterSchema = z.object({
  name: z.string().min(NAME_MIN_LENGTH, validationMessages.name),
  address: z.string().optional()
});
