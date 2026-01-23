import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const NAME_MIN_LENGTH: number = 2;

export const pointSchema = z.object({
  enterpriseId: z.string().min(1, validationMessages.select),
  subEnterpriseId: z.string().optional(),
  name: z.string().min(NAME_MIN_LENGTH, validationMessages.name),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  frequency: z.string().optional(),
  reportPeriod: z.string().optional()
});
