import { httpClient } from "@/lib/http-client";
import type { Condition } from "@/types/condition";
import type { ConditionDocument } from "@/types/condition-document";
import type { Enterprise } from "@/types/enterprise";
import type { Parameter } from "@/types/parameter";
import type { Point } from "@/types/point";
import type { PointParameter } from "@/types/point-parameter";
import type { SubEnterprise } from "@/types/sub-enterprise";
import type { User } from "@/types/user";

const API_BASE_URL: string = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  title?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface UserApiResponse {
  id: string;
  email: string;
  full_name: string | null;
  title: string | null;
  role: string;
  is_active: boolean;
}

interface TokenApiResponse {
  access_token: string;
  token_type: string;
}

interface EnterpriseInput {
  name: string;
  idCc?: string;
  nameCode?: string;
  subEnterprise?: string;
  processNumber?: string;
  licenseCertificateNumber?: string;
  licenseGrantedAt?: string;
  licenseValidity?: string;
  seiProcessNumber?: string;
  renewalDate?: string;
  renewalNumber?: string;
  wasRenewed?: string;
  licenseDueDate?: string;
  state?: string;
}

interface EnterpriseApiResponse {
  id_emp: string;
  id_cc: string | null;
  nome_emp: string | null;
  nome_emprecodigo: string | null;
  sub_empreendimento: string | null;
  num_processo: string | null;
  num_certificado_licenca: string | null;
  data_concessao_licenca: string | null;
  validade_licenca: number | null;
  num_processo_sei: string | null;
  data_renovacao: string | null;
  numero_renovacao: number | null;
  foi_renovado: string | null;
  data_vencimento_licenca: string | null;
  uf: string | null;
}

interface SubEnterpriseApiResponse {
  id_cad_sub: string;
  empreendimento_id: string;
  sub_empreendimento: string;
  created_at: string;
  updated_at: string;
}

interface ConditionInput {
  enterpriseId: string;
  title: string;
  description?: string;
  deadline?: string;
  cycle?: string;
  startDate?: string;
  notes?: string;
  type?: string;
  phase?: string;
  dueDate?: string;
  status?: "active" | "completed" | "inactive";
  deliveryType?: string;
  theme?: string;
  category?: string;
}

interface ConditionApiResponse {
  id_cond: string;
  id_emp: string;
  item: string | null;
  descricao_cond: string | null;
  prazo_cond: string | null;
  ciclo_cond: string | null;
  vencimento_cond: string | null;
  data_inicio: string | null;
  obs_cond: string | null;
  tipo_cond: string | null;
  status_cond: string | null;
  fase_cond: string | null;
  tipo_entrega: string | null;
  tema: string | null;
  categoria: string | null;
  modificado_em: string | null;
}

interface ConditionDocumentApiResponse {
  id: string;
  condicionante_id: string;
  file_name: string;
  mime_type: string | null;
  storage_path: string;
  uploaded_by_id: string | null;
  uploaded_at: string;
}

interface PointInput {
  enterpriseId: string;
  subEnterpriseId?: string;
  name: string;
  startDate?: string;
  endDate?: string;
  frequency?: string;
  reportPeriod?: string;
}

interface PointApiResponse {
  id_ponto: string;
  id_emp: string;
  sub_emp_id: string | null;
  nome_ponto: string | null;
  data_inicio_monitoramento: string | null;
  data_fim_monitoramento: string | null;
  frequencia_coleta: number | null;
  periodicidade_relatorio: number | null;
}

interface ParameterApiResponse {
  id_parametro: string;
  parametro: string | null;
  classe: string | null;
  valor: number | null;
  unidade: string | null;
  sinal: string | null;
  condicao: string | null;
  valor_condicao: number | null;
}

interface RegParameterInput {
  pointId: string;
  parameterIds: string[];
}

interface RegParameterApiResponse {
  id_reg_parametro: string;
  id_ponto: string;
  id_parametro: string;
  parametro: string;
  classe: string | null;
  valor: number;
  unidade: string;
}

interface ApiClient {
  registerUser: (input: RegisterInput) => Promise<User>;
  loginUser: (input: LoginInput) => Promise<{ accessToken: string; tokenType: string }>;
  getCurrentUser: (token: string) => Promise<User>;
  updateCurrentUser: (token: string, input: Partial<RegisterInput>) => Promise<User>;
  listEnterprises: (token: string) => Promise<Enterprise[]>;
  getEnterprise: (token: string, enterpriseId: string) => Promise<Enterprise>;
  createEnterprise: (token: string, input: EnterpriseInput) => Promise<Enterprise>;
  updateEnterprise: (token: string, enterpriseId: string, input: Partial<EnterpriseInput>) => Promise<Enterprise>;
  deleteEnterprise: (token: string, enterpriseId: string) => Promise<void>;
  listSubEnterprises: (token: string, enterpriseId?: string) => Promise<SubEnterprise[]>;
  listConditions: (token: string, enterpriseId?: string) => Promise<Condition[]>;
  getCondition: (token: string, conditionId: string) => Promise<Condition>;
  createCondition: (token: string, input: ConditionInput) => Promise<Condition>;
  updateCondition: (token: string, conditionId: string, input: Partial<ConditionInput>) => Promise<Condition>;
  deleteCondition: (token: string, conditionId: string) => Promise<void>;
  listConditionDocuments: (token: string, conditionId: string) => Promise<ConditionDocument[]>;
  uploadConditionDocument: (token: string, conditionId: string, file: File) => Promise<ConditionDocument>;
  createPoint: (token: string, input: PointInput) => Promise<Point>;
  listParameters: (token: string, filters?: { classe?: string; parametro?: string }) => Promise<Parameter[]>;
  listPointParameters: (token: string, pointId: string) => Promise<PointParameter[]>;
  createPointParameters: (token: string, input: RegParameterInput) => Promise<PointParameter[]>;
}

function buildUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

function mapUserResponse(input: UserApiResponse): User {
  return {
    id: input.id,
    email: input.email,
    fullName: input.full_name,
    title: input.title,
    role: input.role,
    isActive: input.is_active
  };
}

function mapEnterpriseResponse(input: EnterpriseApiResponse): Enterprise {
  return {
    id: input.id_emp,
    idCc: input.id_cc,
    name: input.nome_emp ?? "",
    nameCode: input.nome_emprecodigo,
    subEnterprise: input.sub_empreendimento,
    processNumber: input.num_processo,
    licenseCertificateNumber: input.num_certificado_licenca,
    licenseGrantedAt: input.data_concessao_licenca,
    licenseValidity: input.validade_licenca,
    seiProcessNumber: input.num_processo_sei,
    renewalDate: input.data_renovacao,
    renewalNumber: input.numero_renovacao,
    wasRenewed: input.foi_renovado,
    licenseDueDate: input.data_vencimento_licenca,
    state: input.uf
  };
}

function mapSubEnterpriseResponse(input: SubEnterpriseApiResponse): SubEnterprise {
  return {
    id: input.id_cad_sub,
    enterpriseId: input.empreendimento_id,
    name: input.sub_empreendimento,
    createdAt: input.created_at,
    updatedAt: input.updated_at
  };
}

function mapConditionStatus(status: string): "active" | "completed" | "inactive" {
  if (status === "concluida") {
    return "completed";
  }
  if (status === "inativa") {
    return "inactive";
  }
  return "active";
}

function mapConditionStatusToApi(status: "active" | "completed" | "inactive"): string {
  if (status === "completed") {
    return "concluida";
  }
  if (status === "inactive") {
    return "inativa";
  }
  return "ativa";
}

function mapConditionResponse(input: ConditionApiResponse): Condition {
  return {
    id: input.id_cond,
    enterpriseId: input.id_emp,
    title: input.item ?? "",
    description: input.descricao_cond,
    deadline: input.prazo_cond,
    cycle: input.ciclo_cond,
    startDate: input.data_inicio,
    notes: input.obs_cond,
    type: input.tipo_cond,
    phase: input.fase_cond,
    dueDate: input.vencimento_cond,
    status: mapConditionStatus(input.status_cond ?? ""),
    deliveryType: input.tipo_entrega,
    theme: input.tema,
    category: input.categoria,
    createdAt: input.modificado_em ?? "",
    updatedAt: input.modificado_em ?? ""
  };
}

function mapConditionDocumentResponse(input: ConditionDocumentApiResponse): ConditionDocument {
  return {
    id: input.id,
    conditionId: input.condicionante_id,
    fileName: input.file_name,
    mimeType: input.mime_type,
    storagePath: input.storage_path,
    uploadedById: input.uploaded_by_id,
    uploadedAt: input.uploaded_at
  };
}

function mapPointResponse(input: PointApiResponse): Point {
  return {
    id: input.id_ponto,
    enterpriseId: input.id_emp,
    subEnterpriseId: input.sub_emp_id,
    name: input.nome_ponto ?? "",
    startDate: input.data_inicio_monitoramento,
    endDate: input.data_fim_monitoramento,
    frequency: input.frequencia_coleta,
    reportPeriod: input.periodicidade_relatorio
  };
}

function mapParameterResponse(input: ParameterApiResponse): Parameter {
  return {
    id: input.id_parametro,
    name: input.parametro ?? "",
    className: input.classe,
    value: input.valor,
    unit: input.unidade,
    sign: input.sinal,
    condition: input.condicao,
    conditionValue: input.valor_condicao
  };
}

function mapPointParameterResponse(input: RegParameterApiResponse): PointParameter {
  return {
    id: input.id_reg_parametro,
    pointId: input.id_ponto,
    parameterId: input.id_parametro,
    name: input.parametro,
    className: input.classe,
    value: input.valor,
    unit: input.unidade
  };
}

function filterUndefinedFields(input: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
}

function getOptionalValue(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  return value;
}

function buildEnterprisePayload(input: Partial<EnterpriseInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id_cc: getOptionalValue(input.idCc),
    nome_emp: input.name,
    nome_emprecodigo: getOptionalValue(input.nameCode),
    sub_empreendimento: getOptionalValue(input.subEnterprise),
    num_processo: getOptionalValue(input.processNumber),
    num_certificado_licenca: getOptionalValue(input.licenseCertificateNumber),
    data_concessao_licenca: getOptionalValue(input.licenseGrantedAt),
    validade_licenca: getOptionalValue(input.licenseValidity),
    num_processo_sei: getOptionalValue(input.seiProcessNumber),
    data_renovacao: getOptionalValue(input.renewalDate),
    numero_renovacao: getOptionalValue(input.renewalNumber),
    foi_renovado: getOptionalValue(input.wasRenewed),
    data_vencimento_licenca: getOptionalValue(input.licenseDueDate),
    uf: getOptionalValue(input.state)
  };
  return filterUndefinedFields(payload);
}

function buildConditionPayload(input: Partial<ConditionInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id_emp: input.enterpriseId,
    item: input.title,
    descricao_cond: input.description,
    prazo_cond: input.deadline,
    ciclo_cond: input.cycle,
    data_inicio: input.startDate,
    obs_cond: input.notes,
    tipo_cond: input.type,
    fase_cond: input.phase,
    vencimento_cond: input.dueDate,
    status_cond: input.status ? mapConditionStatusToApi(input.status) : undefined,
    tipo_entrega: input.deliveryType,
    tema: input.theme,
    categoria: input.category
  };
  return filterUndefinedFields(payload);
}

function buildPointPayload(input: Partial<PointInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    nome_ponto: input.name,
    data_inicio_monitoramento: getOptionalValue(input.startDate),
    data_fim_monitoramento: getOptionalValue(input.endDate),
    frequencia_coleta: getOptionalValue(input.frequency),
    periodicidade_relatorio: getOptionalValue(input.reportPeriod),
    id_emp: input.enterpriseId,
    sub_emp_id: getOptionalValue(input.subEnterpriseId)
  };
  return filterUndefinedFields(payload);
}

function buildRegParameterPayload(input: RegParameterInput): Record<string, unknown> {
  return {
    id_ponto: input.pointId,
    parametro_ids: input.parameterIds
  };
}

const apiClient: ApiClient = {
  registerUser: async (input: RegisterInput): Promise<User> => {
    const response: UserApiResponse = await httpClient.executeJsonRequest<UserApiResponse>({
      url: buildUrl("/auth/register"),
      method: "POST",
      body: { email: input.email, password: input.password, full_name: input.fullName, title: input.title }
    });
    return mapUserResponse(response);
  },
  loginUser: async (input: LoginInput): Promise<{ accessToken: string; tokenType: string }> => {
    const formBody: URLSearchParams = new URLSearchParams({
      username: input.email,
      password: input.password
    });
    const response: TokenApiResponse = await httpClient.executeUrlEncodedRequest<TokenApiResponse>({
      url: buildUrl("/auth/login"),
      method: "POST",
      body: formBody
    });
    return { accessToken: response.access_token, tokenType: response.token_type };
  },
  getCurrentUser: async (token: string): Promise<User> => {
    const response: UserApiResponse = await httpClient.executeJsonRequest<UserApiResponse>({
      url: buildUrl("/users/me"),
      method: "GET",
      token
    });
    return mapUserResponse(response);
  },
  updateCurrentUser: async (token: string, input: Partial<RegisterInput>): Promise<User> => {
    const response: UserApiResponse = await httpClient.executeJsonRequest<UserApiResponse>({
      url: buildUrl("/users/me"),
      method: "PATCH",
      token,
      body: filterUndefinedFields({ full_name: input.fullName, title: input.title })
    });
    return mapUserResponse(response);
  },
  listEnterprises: async (token: string): Promise<Enterprise[]> => {
    const response: EnterpriseApiResponse[] = await httpClient.executeJsonRequest<EnterpriseApiResponse[]>({
      url: buildUrl("/empreendimentos/"),
      method: "GET",
      token
    });
    return response.map(mapEnterpriseResponse);
  },
  getEnterprise: async (token: string, enterpriseId: string): Promise<Enterprise> => {
    const response: EnterpriseApiResponse = await httpClient.executeJsonRequest<EnterpriseApiResponse>({
      url: buildUrl(`/empreendimentos/${enterpriseId}`),
      method: "GET",
      token
    });
    return mapEnterpriseResponse(response);
  },
  createEnterprise: async (token: string, input: EnterpriseInput): Promise<Enterprise> => {
    const response: EnterpriseApiResponse = await httpClient.executeJsonRequest<EnterpriseApiResponse>({
      url: buildUrl("/empreendimentos/"),
      method: "POST",
      token,
      body: buildEnterprisePayload(input)
    });
    return mapEnterpriseResponse(response);
  },
  updateEnterprise: async (token: string, enterpriseId: string, input: Partial<EnterpriseInput>): Promise<Enterprise> => {
    const response: EnterpriseApiResponse = await httpClient.executeJsonRequest<EnterpriseApiResponse>({
      url: buildUrl(`/empreendimentos/${enterpriseId}`),
      method: "PATCH",
      token,
      body: buildEnterprisePayload(input)
    });
    return mapEnterpriseResponse(response);
  },
  deleteEnterprise: async (token: string, enterpriseId: string): Promise<void> => {
    await httpClient.executeJsonRequest<void>({
      url: buildUrl(`/empreendimentos/${enterpriseId}`),
      method: "DELETE",
      token
    });
  },
  listSubEnterprises: async (token: string, enterpriseId?: string): Promise<SubEnterprise[]> => {
    const query: string = enterpriseId ? `?empreendimento_id=${enterpriseId}` : "";
    const response: SubEnterpriseApiResponse[] = await httpClient.executeJsonRequest<SubEnterpriseApiResponse[]>({
      url: buildUrl(`/sub-empreendimentos/${query}`),
      method: "GET",
      token
    });
    return response.map(mapSubEnterpriseResponse);
  },
  listConditions: async (token: string, enterpriseId?: string): Promise<Condition[]> => {
    const query: string = enterpriseId ? `?empreendimento_id=${enterpriseId}` : "";
    const response: ConditionApiResponse[] = await httpClient.executeJsonRequest<ConditionApiResponse[]>({
      url: buildUrl(`/condicionantes/${query}`),
      method: "GET",
      token
    });
    return response.map(mapConditionResponse);
  },
  getCondition: async (token: string, conditionId: string): Promise<Condition> => {
    const response: ConditionApiResponse = await httpClient.executeJsonRequest<ConditionApiResponse>({
      url: buildUrl(`/condicionantes/${conditionId}`),
      method: "GET",
      token
    });
    return mapConditionResponse(response);
  },
  createCondition: async (token: string, input: ConditionInput): Promise<Condition> => {
    const response: ConditionApiResponse = await httpClient.executeJsonRequest<ConditionApiResponse>({
      url: buildUrl("/condicionantes/"),
      method: "POST",
      token,
      body: buildConditionPayload(input)
    });
    return mapConditionResponse(response);
  },
  updateCondition: async (token: string, conditionId: string, input: Partial<ConditionInput>): Promise<Condition> => {
    const response: ConditionApiResponse = await httpClient.executeJsonRequest<ConditionApiResponse>({
      url: buildUrl(`/condicionantes/${conditionId}`),
      method: "PATCH",
      token,
      body: buildConditionPayload(input)
    });
    return mapConditionResponse(response);
  },
  deleteCondition: async (token: string, conditionId: string): Promise<void> => {
    await httpClient.executeJsonRequest<void>({
      url: buildUrl(`/condicionantes/${conditionId}`),
      method: "DELETE",
      token
    });
  },
  listConditionDocuments: async (token: string, conditionId: string): Promise<ConditionDocument[]> => {
    const response: ConditionDocumentApiResponse[] = await httpClient.executeJsonRequest<ConditionDocumentApiResponse[]>({
      url: buildUrl(`/condicionantes/${conditionId}/documents`),
      method: "GET",
      token
    });
    return response.map(mapConditionDocumentResponse);
  },
  uploadConditionDocument: async (token: string, conditionId: string, file: File): Promise<ConditionDocument> => {
    const body: FormData = new FormData();
    body.append("file", file);
    const response: ConditionDocumentApiResponse = await httpClient.executeFormRequest<ConditionDocumentApiResponse>({
      url: buildUrl(`/condicionantes/${conditionId}/documents`),
      method: "POST",
      token,
      body
    });
    return mapConditionDocumentResponse(response);
  },
  createPoint: async (token: string, input: PointInput): Promise<Point> => {
    const response: PointApiResponse = await httpClient.executeJsonRequest<PointApiResponse>({
      url: buildUrl("/pontos-coleta/"),
      method: "POST",
      token,
      body: buildPointPayload(input)
    });
    return mapPointResponse(response);
  },
  listParameters: async (token: string, filters?: { classe?: string; parametro?: string }): Promise<Parameter[]> => {
    const params = new URLSearchParams();
    if (filters?.classe) {
      params.append("classe", filters.classe);
    }
    if (filters?.parametro) {
      params.append("parametro", filters.parametro);
    }
    const query: string = params.toString();
    const response: ParameterApiResponse[] = await httpClient.executeJsonRequest<ParameterApiResponse[]>({
      url: buildUrl(`/parametros/${query ? `?${query}` : ""}`),
      method: "GET",
      token
    });
    return response.map(mapParameterResponse);
  },
  listPointParameters: async (token: string, pointId: string): Promise<PointParameter[]> => {
    const response: RegParameterApiResponse[] = await httpClient.executeJsonRequest<RegParameterApiResponse[]>({
      url: buildUrl(`/reg-parametros/?ponto_id=${pointId}`),
      method: "GET",
      token
    });
    return response.map(mapPointParameterResponse);
  },
  createPointParameters: async (token: string, input: RegParameterInput): Promise<PointParameter[]> => {
    const response: RegParameterApiResponse[] = await httpClient.executeJsonRequest<RegParameterApiResponse[]>({
      url: buildUrl("/reg-parametros/"),
      method: "POST",
      token,
      body: buildRegParameterPayload(input)
    });
    return response.map(mapPointParameterResponse);
  }
};

export { apiClient };
