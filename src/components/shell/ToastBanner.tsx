import { CheckCircle2, X } from 'lucide-react';

interface ToastBannerProps {
  message: string;
  onClose: () => void;
}

export function ToastBanner({ message, onClose }: ToastBannerProps) {
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#2D6A45]/30 bg-[#1E2B22] px-4 py-3 text-sm font-medium text-[#F9FAF5] shadow-lg"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E8C75A]" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar aviso"
        className="ml-1 text-[#F9FAF5]/70 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
