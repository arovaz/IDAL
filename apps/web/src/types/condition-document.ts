export interface ConditionDocument {
  id: string;
  conditionId: string;
  fileName: string;
  mimeType: string | null;
  storagePath: string;
  uploadedById: string | null;
  uploadedAt: string;
}
