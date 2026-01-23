import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const NAME_MIN_LENGTH: number = 2;

export const enterpriseSchema = z.object({
  name: z.string().min(NAME_MIN_LENGTH, validationMessages.name),
  idCc: z.string().optional(),
  subEnterprise: z.string().optional(),
  processNumber: z.string().optional(),
  licenseCertificateNumber: z.string().optional(),
  licenseGrantedAt: z.string().optional(),
  licenseValidity: z.string().optional(),
  seiProcessNumber: z.string().optional(),
  renewalDate: z.string().optional(),
  renewalNumber: z.string().optional(),
  wasRenewed: z.string().optional(),
  licenseDueDate: z.string().optional(),
  state: z.string().max(2).optional()
});
