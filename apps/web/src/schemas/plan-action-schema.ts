import { z } from "zod";

import { validationMessages } from "@/lib/validation-messages";

const TITLE_MIN_LENGTH: number = 2;

export const planActionSchema = z.object({
  enterpriseId: z.string().min(1, validationMessages.select),
  subject: z.string().min(TITLE_MIN_LENGTH, validationMessages.name),
  responsible: z.string().min(TITLE_MIN_LENGTH, validationMessages.name),
  status: z.enum(["Andamento", "Atrasado", "Finalizado", "Sem data prevista"]),
  startDate: z.string().min(1, validationMessages.required),
  description: z.string().optional(),
  step: z.string().optional(),
  dueDate: z.string().optional(),
  conclusionDate: z.string().optional(),
  justification: z.string().optional(),
  notes: z.string().optional(),
  criticality: z.union([z.enum(["Baixo", "M\u00e9dio", "Alto"]), z.literal("")]).optional()
});
