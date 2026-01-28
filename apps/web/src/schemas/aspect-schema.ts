import { z } from "zod";

export const aspectSchema = z.object({
  name: z.string().min(1, "Informe o aspecto ambiental")
});
