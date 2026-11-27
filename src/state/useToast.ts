import { useEffect, useState } from 'react';

const TOAST_DURATION_MS = 4500;

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  return { message, notify: setMessage, dismiss: () => setMessage(null) };
}

export type Notify = (message: string) => void;
