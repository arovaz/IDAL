export interface Condition {
  id: string;
  enterpriseId: string;
  title: string;
  description: string | null;
  phase: string | null;
  dueDate: string | null;
  status: "active" | "completed" | "inactive";
  createdAt: string;
  updatedAt: string;
}
