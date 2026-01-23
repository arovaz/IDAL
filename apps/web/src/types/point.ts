export interface Point {
  id: string;
  enterpriseId: string;
  subEnterpriseId: string | null;
  name: string;
  startDate: string | null;
  endDate: string | null;
  frequency: number | null;
  reportPeriod: number | null;
}
