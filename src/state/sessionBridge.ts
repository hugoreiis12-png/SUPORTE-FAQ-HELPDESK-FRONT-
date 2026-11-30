import { hostToken } from '../api/hostConfig';
import { setTokenProvider } from '../api/http';

// Contrato com a página do Bubble (mensagens entre janelas da mesma origem):
//   front -> host: { type: 'helpdesk:ready' } (1ª vez) | { type: 'helpdesk:token-request' } (renovar) | { type: 'helpdesk:logout' }
//   host -> front: { type: 'helpdesk:session', token: '<JWT assinado pelo Bubble>' }
const MSG_READY = 'helpdesk:ready';
const MSG_TOKEN_REQUEST = 'helpdesk:token-request';
const MSG_SESSION = 'helpdesk:session';
const MSG_LOGOUT = 'helpdesk:logout';

const EXPIRY_MARGIN_MS = 30_000;
const HANDSHAKE_TIMEOUT_MS = 15_000;
const HANDSHAKE_RETRY_MS = 1_000;
const MS_PER_SECOND = 1000;
const NO_SESSION_MESSAGE = 'Sessão ausente. Abra a tela pelo Bubble ou informe um token de desenvolvimento.';
const DEV_TOKEN_INVALID_MESSAGE = 'Token inválido ou expirado. Gere outro com scripts\\New-DevToken.ps1.';

interface StoredToken {
  token: string;
  expiresAt: number;
}

let current: StoredToken | null = null;
let started: Promise<void> | null = null;
const waiters: Array<(token: string) => void> = [];

function decodeExpiry(token: string): number {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(payload)) as { exp?: number };
    return (claims.exp ?? 0) * MS_PER_SECOND;
  } catch {
    return 0;
  }
}

function accept(token: string): void {
  current = { token, expiresAt: decodeExpiry(token) };
  waiters.splice(0).forEach((resolve) => resolve(token));
}

function isEmbedded(): boolean {
  return window.top !== window;
}

function postToHost(type: string): void {
  const targets = new Set<Window | null>([window.parent, window.top]);
  targets.forEach((target) => {
    if (target && target !== window) target.postMessage({ type }, window.origin);
  });
}

function onMessage(event: MessageEvent): void {
  if (event.origin !== window.origin) return;
  const data = event.data as { type?: string; token?: unknown } | null;
  if (data?.type === MSG_SESSION && typeof data.token === 'string') accept(data.token);
}

// Repete o pedido a cada segundo: o Bubble pode ainda não ter registrado o ouvinte quando o front sobe.
function requestFromHost(type: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const retry = window.setInterval(() => postToHost(type), HANDSHAKE_RETRY_MS);
    const timeout = window.setTimeout(() => {
      window.clearInterval(retry);
      reject(new Error('A sessão da Comprove não respondeu. Recarregue a página.'));
    }, HANDSHAKE_TIMEOUT_MS);
    waiters.push((token) => {
      window.clearInterval(retry);
      window.clearTimeout(timeout);
      resolve(token);
    });
    postToHost(type);
  });
}

function isFresh(stored: StoredToken): boolean {
  return stored.expiresAt - Date.now() > EXPIRY_MARGIN_MS;
}

async function provideToken(forceRefresh = false): Promise<string> {
  if (current && isFresh(current) && !forceRefresh) return current.token;
  if (isEmbedded()) return requestFromHost(MSG_TOKEN_REQUEST);
  if (current) return current.token;
  throw new Error(NO_SESSION_MESSAGE);
}

async function connect(): Promise<void> {
  const fixedToken = hostToken();
  if (fixedToken) {
    setTokenProvider(async () => fixedToken);
    return;
  }
  window.addEventListener('message', onMessage);
  setTokenProvider(provideToken);
  if (current) return;
  if (!isEmbedded()) throw new Error(NO_SESSION_MESSAGE);
  await requestFromHost(MSG_READY);
}

// Idempotente: chamadas repetidas (StrictMode, tentar de novo) reaproveitam a conexão já aberta.
export function startSessionBridge(): Promise<void> {
  started ??= connect().catch((error: unknown) => {
    started = null;
    throw error;
  });
  return started;
}

// Só desenvolvimento: o token é digitado na tela e fica apenas na memória desta aba (não vai para o bundle).
export function acceptDevToken(rawToken: string): string | null {
  if (!import.meta.env.DEV) return DEV_TOKEN_INVALID_MESSAGE;
  const token = rawToken.trim();
  if (decodeExpiry(token) <= Date.now()) return DEV_TOKEN_INVALID_MESSAGE;
  accept(token);
  return null;
}

export function notifyHostLogout(): void {
  postToHost(MSG_LOGOUT);
}
