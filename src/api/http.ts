// Cliente HTTP base. A URL vem de VITE_API_BASE_URL (build time); o token vem do Bubble via sessão.

export class HelpDeskApiError extends Error {
  constructor(
    readonly status: number,
    readonly correlationId: string | null,
    message: string
  ) {
    super(message);
  }
}

// forceRefresh pede um token novo ao host (usado depois de um 401).
export type TokenProvider = (forceRefresh?: boolean) => Promise<string>;

const HTTP_UNAUTHORIZED = 401;

let tokenProvider: TokenProvider | null = null;

export function setTokenProvider(provider: TokenProvider | null): void {
  tokenProvider = provider;
}

const DEV_API_PORT = '5112';

// Em dev, sem VITE_API_BASE_URL, a API é a que roda no mesmo host da página (funciona pela rede local).
function devApiBase(): string | undefined {
  if (!import.meta.env.DEV) return undefined;
  return `${window.location.protocol}//${window.location.hostname}:${DEV_API_PORT}`;
}

function apiBase(): string {
  const base = import.meta.env.VITE_API_BASE_URL || devApiBase();
  if (!base) throw new Error('VITE_API_BASE_URL não configurada no build.');
  return base.replace(/\/$/, '');
}

async function toApiError(response: Response): Promise<HelpDeskApiError> {
  const problem = (await response.json().catch(() => ({}))) as {
    title?: string;
    detail?: string;
    correlation_id?: string;
  };
  const message = problem.detail ?? problem.title ?? `Falha na API (${response.status}).`;
  return new HelpDeskApiError(response.status, problem.correlation_id ?? null, message);
}

async function send(path: string, init: RequestInit, token: string): Promise<Response> {
  return fetch(`${apiBase()}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...init.headers },
  });
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!tokenProvider) throw new Error('Sessão ainda não iniciada.');
  let response = await send(path, init, await tokenProvider());
  if (response.status === HTTP_UNAUTHORIZED) {
    response = await send(path, init, await tokenProvider(true));
  }
  if (!response.ok) throw await toApiError(response);
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export function postJson<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });
}

// O upload usa a URL assinada devolvida pela API: a assinatura é a autorização, sem Bearer.
export async function uploadSigned(uploadUrl: string, file: File): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  if (!response.ok) throw await toApiError(response);
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Falha inesperada.';
}
