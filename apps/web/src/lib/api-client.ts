import { httpClient } from "@/lib/http-client";
import type { Condition } from "@/types/condition";
import type { ConditionDocument } from "@/types/condition-document";
import type { Enterprise } from "@/types/enterprise";
import type { FollowUp } from "@/types/follow-up";
import type { Aspect } from "@/types/aspect";
import type { Justification } from "@/types/justification";
import type { Parameter } from "@/types/parameter";
import type { PlanAction, PlanCriticality, PlanStatus } from "@/types/plan-action";
import type { Point } from "@/types/point";
import type { PointParameter } from "@/types/point-parameter";
import type { SubEnterprise } from "@/types/sub-enterprise";
import type { Transporter } from "@/types/transporter";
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

interface TransporterInput {
  name: string;
  address?: string;
}

interface TransporterApiResponse {
  id_transportadora: string;
  nome_trasportadora: string | null;
  edereco: string | null;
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

interface PlanActionInput {
  enterpriseId: string;
  subject: string;
  responsible: string;
  status: PlanStatus;
  startDate: string;
  description?: string;
  step?: string;
  dueDate?: string;
  conclusionDate?: string;
  justification?: string;
  notes?: string;
  criticality?: PlanCriticality;
}

interface PlanActionApiResponse {
  id_plan_acao: number;
  id_emp: string;
  assunto: string | null;
  descricao: string | null;
  responsavel: string | null;
  etapa: string | null;
  status_plan_acao: string | null;
  dt_ini_acao: string | null;
  dt_prev_acao: string | null;
  dt_conclusao: string | null;
  justificativa: string | null;
  status_jus: string | null;
  obd_plan_acao: string | null;
  id_flow_up: number | null;
  criticidade: string | null;
}

interface FollowUpInput {
  description: string;
  registeredAt?: string;
}

interface FollowUpApiResponse {
  id_acompanhamento: number;
  id_plan_acao: number;
  acompanhamento: string | null;
  dt_registro: string | null;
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

interface ParameterInput {
  name: string;
  className?: string;
  value?: number;
  unit?: string;
  sign?: string;
  condition?: string;
  conditionValue?: number;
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

interface AspectInput {
  name: string;
}

interface AspectApiResponse {
  id_aspecto: string;
  aspecto_ambiental: string | null;
  modificado_em: string | null;
}

interface JustificationInput {
  enterpriseId: string;
  regParameterId: string;
  aspectId?: string;
  collectedAt?: string;
  justification?: string;
  costCenter?: string;
  parameter?: string;
}

interface JustificationApiResponse {
  id_just: string;
  id_cc: string | null;
  parametro: string | null;
  dt_coleta: string | null;
  justificativa: string | null;
  status_jus: string | null;
  id_emp: string | null;
  id_aspecto: string | null;
  id_reg_parametro: string | null;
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
  listTransporters: (token: string) => Promise<Transporter[]>;
  createTransporter: (token: string, input: TransporterInput) => Promise<Transporter>;
  listConditions: (token: string, enterpriseId?: string) => Promise<Condition[]>;
  getCondition: (token: string, conditionId: string) => Promise<Condition>;
  createCondition: (token: string, input: ConditionInput) => Promise<Condition>;
  updateCondition: (token: string, conditionId: string, input: Partial<ConditionInput>) => Promise<Condition>;
  deleteCondition: (token: string, conditionId: string) => Promise<void>;
  listConditionDocuments: (token: string, conditionId: string) => Promise<ConditionDocument[]>;
  uploadConditionDocument: (token: string, conditionId: string, file: File) => Promise<ConditionDocument>;
  listActionPlans: (
    token: string,
    filters?: {
      enterpriseId?: string;
      costCenter?: string;
      subject?: string;
      status?: string;
      completedFrom?: string;
      completedTo?: string;
    }
  ) => Promise<PlanAction[]>;
  createActionPlan: (token: string, input: PlanActionInput) => Promise<PlanAction>;
  updateActionPlan: (token: string, planId: number, input: Partial<PlanActionInput>) => Promise<PlanAction>;
  listActionPlanFollowUps: (token: string, planId: number) => Promise<FollowUp[]>;
  createActionPlanFollowUp: (token: string, planId: number, input: FollowUpInput) => Promise<FollowUp>;
  createPoint: (token: string, input: PointInput) => Promise<Point>;
  listParameters: (token: string, filters?: { classe?: string; parametro?: string }) => Promise<Parameter[]>;
  createParameter: (token: string, input: ParameterInput) => Promise<Parameter>;
  updateParameter: (token: string, parameterId: string, input: Partial<ParameterInput>) => Promise<Parameter>;
  listPointParameters: (token: string, pointId: string) => Promise<PointParameter[]>;
  createPointParameters: (token: string, input: RegParameterInput) => Promise<PointParameter[]>;
  listRegParameters: (token: string, pointId?: string) => Promise<PointParameter[]>;
  listAspects: (token: string) => Promise<Aspect[]>;
  createAspect: (token: string, input: AspectInput) => Promise<Aspect>;
  updateAspect: (token: string, aspectId: string, input: Partial<AspectInput>) => Promise<Aspect>;
  deleteAspect: (token: string, aspectId: string) => Promise<void>;
  listJustifications: (
    token: string,
    filters?: { enterpriseId?: string; status?: string; regParameterId?: string }
  ) => Promise<Justification[]>;
  createJustification: (token: string, input: JustificationInput) => Promise<Justification>;
  updateJustification: (token: string, justificationId: string, input: Partial<JustificationInput>) => Promise<Justification>;
  deleteJustification: (token: string, justificationId: string) => Promise<void>;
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

function mapTransporterResponse(input: TransporterApiResponse): Transporter {
  return {
    id: input.id_transportadora,
    name: input.nome_trasportadora ?? "",
    address: input.edereco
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

function mapPlanStatus(status: string | null): PlanStatus {
  if (status === "Atrasado" || status === "Finalizado" || status === "Sem data prevista") {
    return status;
  }
  return "Andamento";
}

function mapPlanCriticality(value: string | null): PlanCriticality | null {
  if (value === "Baixo" || value === "M\u00e9dio" || value === "Alto") {
    return value;
  }
  return null;
}

function mapPlanActionResponse(input: PlanActionApiResponse): PlanAction {
  return {
    id: input.id_plan_acao,
    enterpriseId: input.id_emp,
    subject: input.assunto ?? "",
    description: input.descricao,
    responsible: input.responsavel ?? "",
    step: input.etapa,
    status: mapPlanStatus(input.status_plan_acao),
    startDate: input.dt_ini_acao ?? "",
    dueDate: input.dt_prev_acao,
    conclusionDate: input.dt_conclusao,
    justification: input.justificativa,
    statusJustification: input.status_jus,
    notes: input.obd_plan_acao,
    followUpId: input.id_flow_up,
    criticality: mapPlanCriticality(input.criticidade)
  };
}

function mapFollowUpResponse(input: FollowUpApiResponse): FollowUp {
  return {
    id: input.id_acompanhamento,
    planId: input.id_plan_acao,
    description: input.acompanhamento,
    registeredAt: input.dt_registro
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

function mapAspectResponse(input: AspectApiResponse): Aspect {
  return {
    id: input.id_aspecto,
    name: input.aspecto_ambiental ?? "",
    modifiedAt: input.modificado_em ?? null
  };
}

function mapJustificationResponse(input: JustificationApiResponse): Justification {
  return {
    id: input.id_just,
    costCenter: input.id_cc,
    parameter: input.parametro,
    collectedAt: input.dt_coleta,
    justification: input.justificativa,
    status: input.status_jus,
    enterpriseId: input.id_emp,
    aspectId: input.id_aspecto,
    regParameterId: input.id_reg_parametro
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

function buildTransporterPayload(input: Partial<TransporterInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    nome_trasportadora: input.name,
    edereco: getOptionalValue(input.address)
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

function buildPlanActionPayload(input: Partial<PlanActionInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id_emp: input.enterpriseId,
    assunto: input.subject,
    descricao: input.description,
    responsavel: input.responsible,
    etapa: input.step,
    status_plan_acao: input.status,
    dt_ini_acao: getOptionalValue(input.startDate),
    dt_prev_acao: getOptionalValue(input.dueDate),
    dt_conclusao: getOptionalValue(input.conclusionDate),
    justificativa: input.justification,
    obd_plan_acao: input.notes,
    criticidade: input.criticality
  };
  return filterUndefinedFields(payload);
}

function buildFollowUpPayload(input: FollowUpInput): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    acompanhamento: input.description,
    dt_registro: getOptionalValue(input.registeredAt)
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

function buildParameterPayload(input: Partial<ParameterInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    parametro: input.name,
    classe: getOptionalValue(input.className),
    valor: input.value,
    unidade: getOptionalValue(input.unit),
    sinal: getOptionalValue(input.sign),
    condicao: getOptionalValue(input.condition),
    valor_condicao: input.conditionValue
  };
  return filterUndefinedFields(payload);
}

function buildAspectPayload(input: Partial<AspectInput>): Record<string, unknown> {
  return filterUndefinedFields({ aspecto_ambiental: input.name });
}

function buildJustificationPayload(input: Partial<JustificationInput>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id_emp: input.enterpriseId,
    id_reg_parametro: input.regParameterId,
    id_aspecto: input.aspectId,
    dt_coleta: getOptionalValue(input.collectedAt),
    justificativa: input.justification,
    id_cc: input.costCenter,
    parametro: input.parameter
  };
  return filterUndefinedFields(payload);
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
  listTransporters: async (token: string): Promise<Transporter[]> => {
    const response: TransporterApiResponse[] = await httpClient.executeJsonRequest<TransporterApiResponse[]>({
      url: buildUrl("/transportadoras/"),
      method: "GET",
      token
    });
    return response.map(mapTransporterResponse);
  },
  createTransporter: async (token: string, input: TransporterInput): Promise<Transporter> => {
    const response: TransporterApiResponse = await httpClient.executeJsonRequest<TransporterApiResponse>({
      url: buildUrl("/transportadoras/"),
      method: "POST",
      token,
      body: buildTransporterPayload(input)
    });
    return mapTransporterResponse(response);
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
  listActionPlans: async (
    token: string,
    filters?: {
      enterpriseId?: string;
      costCenter?: string;
      subject?: string;
      status?: string;
      completedFrom?: string;
      completedTo?: string;
    }
  ): Promise<PlanAction[]> => {
    const params = new URLSearchParams();
    if (filters?.enterpriseId) {
      params.append("empreendimento_id", filters.enterpriseId);
    }
    if (filters?.costCenter) {
      params.append("centro_custo", filters.costCenter);
    }
    if (filters?.subject) {
      params.append("assunto", filters.subject);
    }
    if (filters?.status) {
      params.append("status_plan_acao", filters.status);
    }
    if (filters?.completedFrom) {
      params.append("dt_conclusao_inicio", filters.completedFrom);
    }
    if (filters?.completedTo) {
      params.append("dt_conclusao_fim", filters.completedTo);
    }
    const query: string = params.toString();
    const response: PlanActionApiResponse[] = await httpClient.executeJsonRequest<PlanActionApiResponse[]>({
      url: buildUrl(`/planos/${query ? `?${query}` : ""}`),
      method: "GET",
      token
    });
    return response.map(mapPlanActionResponse);
  },
  createActionPlan: async (token: string, input: PlanActionInput): Promise<PlanAction> => {
    const response: PlanActionApiResponse = await httpClient.executeJsonRequest<PlanActionApiResponse>({
      url: buildUrl("/planos/"),
      method: "POST",
      token,
      body: buildPlanActionPayload(input)
    });
    return mapPlanActionResponse(response);
  },
  updateActionPlan: async (token: string, planId: number, input: Partial<PlanActionInput>): Promise<PlanAction> => {
    const response: PlanActionApiResponse = await httpClient.executeJsonRequest<PlanActionApiResponse>({
      url: buildUrl(`/planos/${planId}`),
      method: "PATCH",
      token,
      body: buildPlanActionPayload(input)
    });
    return mapPlanActionResponse(response);
  },
  listActionPlanFollowUps: async (token: string, planId: number): Promise<FollowUp[]> => {
    const response: FollowUpApiResponse[] = await httpClient.executeJsonRequest<FollowUpApiResponse[]>({
      url: buildUrl(`/planos/${planId}/follow-ups`),
      method: "GET",
      token
    });
    return response.map(mapFollowUpResponse);
  },
  createActionPlanFollowUp: async (token: string, planId: number, input: FollowUpInput): Promise<FollowUp> => {
    const response: FollowUpApiResponse = await httpClient.executeJsonRequest<FollowUpApiResponse>({
      url: buildUrl(`/planos/${planId}/follow-ups`),
      method: "POST",
      token,
      body: buildFollowUpPayload(input)
    });
    return mapFollowUpResponse(response);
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
  createParameter: async (token: string, input: ParameterInput): Promise<Parameter> => {
    const response: ParameterApiResponse = await httpClient.executeJsonRequest<ParameterApiResponse>({
      url: buildUrl("/parametros/"),
      method: "POST",
      token,
      body: buildParameterPayload(input)
    });
    return mapParameterResponse(response);
  },
  updateParameter: async (token: string, parameterId: string, input: Partial<ParameterInput>): Promise<Parameter> => {
    const response: ParameterApiResponse = await httpClient.executeJsonRequest<ParameterApiResponse>({
      url: buildUrl(`/parametros/${parameterId}`),
      method: "PATCH",
      token,
      body: buildParameterPayload(input)
    });
    return mapParameterResponse(response);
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
  },
  listRegParameters: async (token: string, pointId?: string): Promise<PointParameter[]> => {
    const query = pointId ? `?ponto_id=${pointId}` : "";
    const response: RegParameterApiResponse[] = await httpClient.executeJsonRequest<RegParameterApiResponse[]>({
      url: buildUrl(`/reg-parametros/${query}`),
      method: "GET",
      token
    });
    return response.map(mapPointParameterResponse);
  },
  listAspects: async (token: string): Promise<Aspect[]> => {
    const response: AspectApiResponse[] = await httpClient.executeJsonRequest<AspectApiResponse[]>({
      url: buildUrl("/aspectos-ambientais/"),
      method: "GET",
      token
    });
    return response.map(mapAspectResponse);
  },
  createAspect: async (token: string, input: AspectInput): Promise<Aspect> => {
    const response: AspectApiResponse = await httpClient.executeJsonRequest<AspectApiResponse>({
      url: buildUrl("/aspectos-ambientais/"),
      method: "POST",
      token,
      body: buildAspectPayload(input)
    });
    return mapAspectResponse(response);
  },
  updateAspect: async (token: string, aspectId: string, input: Partial<AspectInput>): Promise<Aspect> => {
    const response: AspectApiResponse = await httpClient.executeJsonRequest<AspectApiResponse>({
      url: buildUrl(`/aspectos-ambientais/${aspectId}`),
      method: "PATCH",
      token,
      body: buildAspectPayload(input)
    });
    return mapAspectResponse(response);
  },
  deleteAspect: async (token: string, aspectId: string): Promise<void> => {
    await httpClient.executeJsonRequest<void>({
      url: buildUrl(`/aspectos-ambientais/${aspectId}`),
      method: "DELETE",
      token
    });
  },
  listJustifications: async (
    token: string,
    filters?: { enterpriseId?: string; status?: string; regParameterId?: string }
  ): Promise<Justification[]> => {
    const params = new URLSearchParams();
    if (filters?.enterpriseId) {
      params.append("id_emp", filters.enterpriseId);
    }
    if (filters?.status) {
      params.append("status_jus", filters.status);
    }
    if (filters?.regParameterId) {
      params.append("id_reg_parametro", filters.regParameterId);
    }
    const query = params.toString();
    const response: JustificationApiResponse[] = await httpClient.executeJsonRequest<JustificationApiResponse[]>({
      url: buildUrl(`/justificativas/${query ? `?${query}` : ""}`),
      method: "GET",
      token
    });
    return response.map(mapJustificationResponse);
  },
  createJustification: async (token: string, input: JustificationInput): Promise<Justification> => {
    const response: JustificationApiResponse = await httpClient.executeJsonRequest<JustificationApiResponse>({
      url: buildUrl("/justificativas/"),
      method: "POST",
      token,
      body: buildJustificationPayload(input)
    });
    return mapJustificationResponse(response);
  },
  updateJustification: async (
    token: string,
    justificationId: string,
    input: Partial<JustificationInput>
  ): Promise<Justification> => {
    const response: JustificationApiResponse = await httpClient.executeJsonRequest<JustificationApiResponse>({
      url: buildUrl(`/justificativas/${justificationId}`),
      method: "PATCH",
      token,
      body: buildJustificationPayload(input)
    });
    return mapJustificationResponse(response);
  },
  deleteJustification: async (token: string, justificationId: string): Promise<void> => {
    await httpClient.executeJsonRequest<void>({
      url: buildUrl(`/justificativas/${justificationId}`),
      method: "DELETE",
      token
    });
  }
};

export { apiClient };
