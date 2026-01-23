export interface Enterprise {
  id: string;
  idCc: string | null;
  name: string;
  nameCode: string | null;
  subEnterprise: string | null;
  processNumber: string | null;
  licenseCertificateNumber: string | null;
  licenseGrantedAt: string | null;
  licenseValidity: number | null;
  seiProcessNumber: string | null;
  renewalDate: string | null;
  renewalNumber: number | null;
  wasRenewed: string | null;
  licenseDueDate: string | null;
  state: string | null;
}
