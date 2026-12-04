import { hostToken } from '../api/hostConfig';
import { setTokenProvider } from '../api/http';

// Contrato com a página do Bubble (mensagens entre janelas da mesma origem):
//   front -> host: { type: 'helpdesk:ready' } (1ª vez) | { type: 'helpdesk:token-request' } (obter token) | { type: 'helpdesk:logout' }
//   host -> front: { type: 'helpdesk:session', token: '<JWT>' } | { type: 'helpdesk:session-denied', reason: 'sem-login' | 'sem-cadastro' } | { type: 'helpdesk:session-unavailable' }
const MSG_READY = 'helpdesk:ready';
const MSG_TOKEN_REQUEST = 'helpdesk:token-request';
const MSG_SESSION = 'helpdesk:session';
const MSG_SESSION_DENIED = 'helpdesk:session-denied';
const MSG_SESSION_UNAVAILABLE = 'helpdesk:session-unavailable';
const MSG_LOGOUT = 'helpdesk:logout';
const NOT_LOGGED_MESSAGE = 'Você não está logado no Comprove. Entre pelo menu do Comprove e abra esta tela de novo.';
const NO_PERSON_MESSAGE = 'Não encontramos um cadastro ativo para esta sessão. Abra esta tela pelo menu do Comprove, que leva a sua identificação.';
const UNAVAILABLE_MESSAGE = 'Não foi possível confirmar sua sessão agora. Tente novamente em instantes.';

const HANDSHAKE_TIMEOUT_MS = 15_000;
const HANDSHAKE_RETRY_MS = 1_000;
const MS_PER_SECOND = 1000;
const TOKEN_STORAGE_KEY = 'comprove.helpdesk.session.v1';
const SESSION_EXPIRED_MESSAGE = 'Sua sessão expirou. Entre novamente no Comprove.';
const NO_SESSION_MESSAGE = 'Sessão ausente. Abra a tela pelo Bubble ou informe um token de desenvolvimento.';
const DEV_TOKEN_INVALID_MESSAGE = 'Token inválido ou expirado. Gere outro com scripts\\New-DevToken.ps1.';

interface StoredToken {
  token: string;
  expiresAt: number;
}

interface Waiter {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}

let current: StoredToken | null = null;
let started: Promise<void> | null = null;
let expiryTimer: number | null = null;
let sessionEnded = false;
let refusal: string | null = null;
const waiters: Waiter[] = [];

function decodeExpiry(token: string): number {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(payload)) as { exp?: number };
    return (claims.exp ?? 0) * MS_PER_SECOND;
  } catch {
    return 0;
  }
}

function removeStoredToken(): void {
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // O token em memória ainda permite usar a página atual se o navegador bloquear storage.
  }
}

function stopExpiryTimer(): void {
  if (expiryTimer !== null) window.clearTimeout(expiryTimer);
  expiryTimer = null;
}

// Expiração do token: a página do Bubble encerra a sessão Comprove e leva para o login.
function expireSession(): void {
  current = null;
  sessionEnded = true;
  refusal = null;
  stopExpiryTimer();
  removeStoredToken();
  rejectWaiters(SESSION_EXPIRED_MESSAGE);
  postToHost('helpdesk:session-expired');
}

function rejectWaiters(message: string): void {
  waiters.splice(0).forEach((waiter) => waiter.reject(new Error(message)));
}

function accept(token: string, persist = true): void {
  const expiresAt = decodeExpiry(token);
  if (expiresAt <= Date.now()) {
    expireSession();
    return;
  }
  current = { token, expiresAt };
  sessionEnded = false;
  refusal = null;
  stopExpiryTimer();
  if (persist) {
    try {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // O token segue disponível em memória nesta página.
    }
  }
  expiryTimer = window.setTimeout(() => expireSession(), expiresAt - Date.now());
  waiters.splice(0).forEach((waiter) => waiter.resolve(token));
}

// Recusa sem encerrar o login do Bubble: o usuário fica no Comprove e vê o motivo nesta tela.
function refuse(message: string): void {
  current = null;
  sessionEnded = true;
  refusal = message;
  stopExpiryTimer();
  removeStoredToken();
  rejectWaiters(message);
}

function denialMessage(reason: unknown): string {
  return reason === 'sem-login' ? NOT_LOGGED_MESSAGE : NO_PERSON_MESSAGE;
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
  const data = event.data as { type?: string; token?: unknown; reason?: unknown } | null;
  if (data?.type === MSG_SESSION && typeof data.token === 'string') accept(data.token);
  if (data?.type === MSG_SESSION_DENIED) refuse(denialMessage(data.reason));
  if (data?.type === MSG_SESSION_UNAVAILABLE) rejectWaiters(UNAVAILABLE_MESSAGE);
}

// Repete o pedido a cada segundo: o Bubble pode ainda não ter registrado o ouvinte quando o front sobe.
function requestFromHost(type: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const retry = window.setInterval(() => postToHost(type), HANDSHAKE_RETRY_MS);
    const timeout = window.setTimeout(() => {
      window.clearInterval(retry);
      reject(new Error('A sessão da Comprove não respondeu. Recarregue a página.'));
    }, HANDSHAKE_TIMEOUT_MS);
    const stop = () => {
      window.clearInterval(retry);
      window.clearTimeout(timeout);
    };
    waiters.push({
      resolve: (token) => { stop(); resolve(token); },
      reject: (error) => { stop(); reject(error); },
    });
    postToHost(type);
  });
}

function restoreStoredToken(): boolean {
  let raw: string | null;
  try {
    raw = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;

  try {
    const stored = JSON.parse(raw) as StoredToken;
    const expiresAt = decodeExpiry(stored.token);
    if (!stored.token || expiresAt <= Date.now()) {
      expireSession();
      return true;
    }
    accept(stored.token);
    return true;
  } catch {
    removeStoredToken();
    return false;
  }
}

async function provideToken(forceRefresh = false): Promise<string> {
  if (sessionEnded) throw new Error(refusal ?? SESSION_EXPIRED_MESSAGE);
  if (forceRefresh || (current && current.expiresAt <= Date.now())) {
    expireSession();
    throw new Error(SESSION_EXPIRED_MESSAGE);
  }
  if (current) return current.token;
  if (isEmbedded()) return requestFromHost(MSG_TOKEN_REQUEST);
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
  if (restoreStoredToken()) return;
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
  accept(token, false);
  return null;
}

// Troca o token da sessão por outro emitido pela API (ex.: depois de corrigir o cadastro).
export function acceptSessionToken(token: string): void {
  accept(token);
}

export function notifyHostLogout(): void {
  current = null;
  sessionEnded = true;
  stopExpiryTimer();
  removeStoredToken();
  postToHost(MSG_LOGOUT);
}
