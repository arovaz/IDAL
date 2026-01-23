export interface Parameter {
  id: string;
  name: string;
  className: string | null;
  value: number | null;
  unit: string | null;
  sign: string | null;
  condition: string | null;
  conditionValue: number | null;
}
