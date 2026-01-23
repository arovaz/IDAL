export interface User {
  id: string;
  email: string;
  fullName: string | null;
  title: string | null;
  role: string;
  isActive: boolean;
}
