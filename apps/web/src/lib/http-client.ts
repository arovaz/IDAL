interface JsonRequestParams {
  url: string;
  method: HttpMethod;
  body?: unknown;
  token?: string | null;
}

interface FormRequestParams {
  url: string;
  method: HttpMethod;
  body: FormData;
  token?: string | null;
}

interface UrlEncodedRequestParams {
  url: string;
  method: HttpMethod;
  body: URLSearchParams;
  token?: string | null;
}

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

type HeadersRecord = Record<string, string>;

type ResponseBody = unknown;

interface HttpClient {
  executeJsonRequest: <TResponse>(params: JsonRequestParams) => Promise<TResponse>;
  executeFormRequest: <TResponse>(params: FormRequestParams) => Promise<TResponse>;
  executeUrlEncodedRequest: <TResponse>(params: UrlEncodedRequestParams) => Promise<TResponse>;
}

function buildHeaders(token: string | null | undefined, contentType: string | null): HeadersRecord {
  const headers: HeadersRecord = { Accept: "application/json" };
  if (contentType) {
    headers["Content-Type"] = contentType;
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function getResponseErrorMessage(body: ResponseBody): string {
  if (!body || typeof body !== "object") {
    return "Request failed";
  }
  if ("detail" in body && typeof body.detail === "string") {
    return body.detail;
  }
  return "Request failed";
}

async function parseResponseBody(response: Response): Promise<ResponseBody> {
  const contentType: string | null = response.headers.get("content-type");
  const hasJsonBody: boolean = Boolean(contentType && contentType.includes("application/json"));
  if (!hasJsonBody) {
    return null;
  }
  return response.json();
}

async function executeRequest<TResponse>(request: Request): Promise<TResponse> {
  const response: Response = await fetch(request);
  const responseBody: ResponseBody = await parseResponseBody(response);
  if (!response.ok) {
    const message: string = getResponseErrorMessage(responseBody);
    throw new Error(message);
  }
  return responseBody as TResponse;
}

function buildJsonRequest(params: JsonRequestParams): Request {
  const bodyValue: string | undefined = params.body ? JSON.stringify(params.body) : undefined;
  const headers: HeadersRecord = buildHeaders(params.token, "application/json");
  return new Request(params.url, { method: params.method, headers, body: bodyValue });
}

function buildFormRequest(params: FormRequestParams): Request {
  const headers: HeadersRecord = buildHeaders(params.token, null);
  return new Request(params.url, { method: params.method, headers, body: params.body });
}

function buildUrlEncodedRequest(params: UrlEncodedRequestParams): Request {
  const headers: HeadersRecord = buildHeaders(params.token, "application/x-www-form-urlencoded");
  return new Request(params.url, { method: params.method, headers, body: params.body.toString() });
}

function createHttpClient(): HttpClient {
  return {
    executeJsonRequest: async <TResponse>(params: JsonRequestParams): Promise<TResponse> => {
      const request: Request = buildJsonRequest(params);
      return executeRequest<TResponse>(request);
    },
    executeFormRequest: async <TResponse>(params: FormRequestParams): Promise<TResponse> => {
      const request: Request = buildFormRequest(params);
      return executeRequest<TResponse>(request);
    },
    executeUrlEncodedRequest: async <TResponse>(params: UrlEncodedRequestParams): Promise<TResponse> => {
      const request: Request = buildUrlEncodedRequest(params);
      return executeRequest<TResponse>(request);
    }
  };
}

const httpClient: HttpClient = createHttpClient();

export { httpClient };
