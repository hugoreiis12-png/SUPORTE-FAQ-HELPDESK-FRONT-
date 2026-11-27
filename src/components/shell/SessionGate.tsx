import type { ReactNode } from 'react';
import { LoaderCircle, ShieldAlert } from 'lucide-react';
import { SessionState } from '../../state/useSession';
import { BrandLogo } from './BrandLogo';
import { DevTokenForm } from './DevTokenForm';

interface SessionGateProps {
  state: Exclude<SessionState, { status: 'ready' }>;
  badge: string;
  onRetry: () => void;
}

function GateCard({ badge, children }: { badge: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F6EE] px-4 py-12 text-[#1E2B22]">
      <div className="w-full max-w-md rounded-2xl border border-[#D6DCC8] bg-[#FDFDF9] p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <BrandLogo sizeClass="h-9 w-9" fallbackTextClass="text-sm" />
          <div>
            <span className="block text-lg font-bold tracking-tight text-[#11140d]">Comprove</span>
            <span className="block text-xs text-[#5E6B60]">{badge}</span>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

// A autenticação acontece no Bubble. Aqui só se espera a sessão chegar (ou se mostra por que não veio).
export function SessionGate({ state, badge, onRetry }: SessionGateProps) {
  if (state.status === 'connecting') {
    return (
      <GateCard badge={badge}>
        <p role="status" className="mt-6 flex items-center gap-2 text-sm text-[#5E6B60]">
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          Conectando à sua sessão Comprove…
        </p>
      </GateCard>
    );
  }

  return (
    <GateCard badge={badge}>
      <h1 className="mt-6 text-xl font-bold tracking-tight text-[#11140d]">Não foi possível iniciar sua sessão</h1>
      <p role="alert" className="mt-2 text-sm text-[#991B1B]">
        {state.message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 rounded-xl bg-[#2D6A45] px-4 py-2 text-sm font-semibold text-[#F9FAF5] hover:bg-[#245a3a]"
      >
        Tentar novamente
      </button>
      {import.meta.env.DEV && <DevTokenForm onAccepted={onRetry} />}
    </GateCard>
  );
}

export function AccessDeniedNotice({ badge, message }: { badge: string; message: string }) {
  return (
    <GateCard badge={badge}>
      <h1 className="mt-6 flex items-center gap-2 text-xl font-bold tracking-tight text-[#11140d]">
        <ShieldAlert className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
        Acesso restrito
      </h1>
      <p className="mt-2 text-sm text-[#5E6B60]">{message}</p>
    </GateCard>
  );
}
