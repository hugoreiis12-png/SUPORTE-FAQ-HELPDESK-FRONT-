import { AlertTriangle } from 'lucide-react';

interface ProfileCompletionBannerProps {
  onComplete: () => void;
}

// Sem nome e celular corretos a dúvida ainda é registrada, mas o aviso por WhatsApp não chega ao solicitante.
export function ProfileCompletionBanner({ onComplete }: ProfileCompletionBannerProps) {
  return (
    <section
      aria-label="Cadastro incompleto"
      className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
        <p className="text-sm text-[#78350F]">
          Complete seu cadastro com nome e celular. Os avisos de abertura e fechamento dos seus chamados são enviados para esse número.
        </p>
      </div>
      <button
        type="button"
        onClick={onComplete}
        className="whitespace-nowrap rounded-lg bg-[#2D6A45] px-3.5 py-2 text-xs font-semibold text-[#F9FAF5] hover:bg-[#245a3a]"
      >
        Completar cadastro
      </button>
    </section>
  );
}
