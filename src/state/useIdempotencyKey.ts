import { useCallback, useRef } from 'react';

interface PendingKey {
  signature: string;
  key: string;
}

export interface IdempotencyKey {
  keyFor: (payload: unknown) => string;
  release: (key: string) => void;
}

const KEY_BYTES = 16;

// crypto.randomUUID só existe em contexto seguro (HTTPS/localhost); getRandomValues funciona também em HTTP.
export function createKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// Repetir o mesmo envio reaproveita a chave; conteúdo novo ou envio concluído gera outra.
export function useIdempotencyKey(): IdempotencyKey {
  const pending = useRef<PendingKey | null>(null);

  const keyFor = useCallback((payload: unknown): string => {
    const signature = JSON.stringify(payload);
    if (pending.current?.signature !== signature) {
      pending.current = { signature, key: createKey() };
    }
    return pending.current.key;
  }, []);

  const release = useCallback((key: string): void => {
    if (pending.current?.key === key) pending.current = null;
  }, []);

  return { keyFor, release };
}
