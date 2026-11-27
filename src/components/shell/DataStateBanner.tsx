import { LoaderCircle, RefreshCw, TriangleAlert } from 'lucide-react';
import { RemoteStatus } from '../../state/useRemoteData';

interface DataStateBannerProps {
  status: RemoteStatus;
  error: string | null;
  loadingLabel: string;
  onRetry: () => void;
}

// Estado assíncrono visível: carregando e erro (o vazio é tratado pela própria lista).
export function DataStateBanner({ status, error, loadingLabel, onRetry }: DataStateBannerProps) {
  if (status === 'ready') return null;

  if (status === 'loading') {
    return (
      <p role="status" className="mb-4 flex items-center gap-2 text-sm text-[#5E6B60]">
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        {loadingLabel}
      </p>
    );
  }

  return (
    <div
      role="alert"
      className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
    >
      <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">{error ?? 'Falha ao carregar os dados.'}</span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DC2626]/30 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[#FEE2E2]"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Tentar novamente
      </button>
    </div>
  );
}
