export interface Condition {
  id: string;
  enterpriseId: string;
  title: string;
  description: string | null;
  deadline: string | null;
  cycle: string | null;
  startDate: string | null;
  notes: string | null;
  type: string | null;
  phase: string | null;
  dueDate: string | null;
  status: "active" | "completed" | "inactive";
  deliveryType: string | null;
  theme: string | null;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}
