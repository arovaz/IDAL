export type PlanStatus = "Andamento" | "Atrasado" | "Finalizado" | "Sem data prevista";
export type PlanCriticality = "Baixo" | "M\u00e9dio" | "Alto";

export interface PlanAction {
  id: number;
  enterpriseId: string;
  subject: string;
  description: string | null;
  responsible: string;
  step: string | null;
  status: PlanStatus;
  startDate: string;
  dueDate: string | null;
  conclusionDate: string | null;
  justification: string | null;
  statusJustification: string | null;
  notes: string | null;
  followUpId: number | null;
  criticality: PlanCriticality | null;
}
