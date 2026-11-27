import { useEffect } from 'react';
import { X } from 'lucide-react';

export interface LightboxImage {
  url: string;
  title: string;
}

interface ImageLightboxProps {
  image: LightboxImage;
  onClose: () => void;
}

export function ImageLightbox({ image, onClose }: ImageLightboxProps) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualização ampliada da imagem"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11140d]/80 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-[#D6DCC8] bg-[#FDFDF9] p-3 shadow-2xl"
      >
        <div className="mb-2 flex items-center justify-between gap-4 px-1">
          <p className="truncate text-sm font-semibold text-[#11140d]">{image.title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6DCC8] text-[#1E2B22] hover:border-[#2D6A45] hover:text-[#2D6A45]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <img
          src={image.url}
          alt={image.title}
          referrerPolicy="no-referrer"
          className="max-h-[78vh] w-auto rounded-xl object-contain"
        />
      </div>
    </div>
  );
}
