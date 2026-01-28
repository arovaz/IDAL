import { z } from "zod";

export const justificationSchema = z.object({
  enterpriseId: z.string().min(1, "Selecione o empreendimento"),
  regParameterId: z.string().min(1, "Selecione o parâmetro"),
  aspectId: z.string().optional(),
  collectedAt: z.string().optional(),
  justification: z.string().optional(),
  costCenter: z.string().optional(),
  parameter: z.string().optional()
});
