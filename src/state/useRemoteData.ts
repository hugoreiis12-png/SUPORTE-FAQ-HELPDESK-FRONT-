import { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from 'react';
import { messageOf } from '../api/http';

export type RemoteStatus = 'loading' | 'ready' | 'error';

const POLL_INTERVAL_MS = 20_000;

export interface RemoteData<T> {
  data: T | null;
  status: RemoteStatus;
  error: string | null;
  reload: () => Promise<void>;
  setData: Dispatch<SetStateAction<T | null>>;
}

// Estado de servidor separado do estado de UI. Recarrega em silêncio enquanto a aba está visível.
export function useRemoteData<T>(load: () => Promise<T>, enabled: boolean): RemoteData<T> {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<RemoteStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(async () => {
    try {
      setData(await loadRef.current());
      setError(null);
      setStatus('ready');
    } catch (failure) {
      setError(messageOf(failure));
      setStatus((previous) => (previous === 'ready' ? 'ready' : 'error'));
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    void reload();
    const timer = window.setInterval(() => {
      if (!document.hidden) void reload();
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [enabled, reload]);

  return { data, status, error, reload, setData };
}
