interface ResolutionImagePreviewProps {
  url: string;
  name: string;
  title: string;
  heightClass: string;
  onOpen: (url: string, title: string) => void;
}

// Imagem que o Help Desk anexou à resolução oficial. Clicar amplia.
export function ResolutionImagePreview({ url, name, title, heightClass, onOpen }: ResolutionImagePreviewProps) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-[#5E6B60]">Imagem da resolução</h4>
      <button
        type="button"
        onClick={() => onOpen(url, title)}
        className="group mt-1.5 block w-full overflow-hidden rounded-xl border border-[#D6DCC8] bg-white text-left transition-colors hover:border-[#2D6A45]"
      >
        <img
          src={url}
          alt={name || title}
          referrerPolicy="no-referrer"
          className={`${heightClass} w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]`}
        />
        <div className="flex items-center justify-between px-3 py-2 text-xs text-[#5E6B60]">
          <span className="truncate">{name || 'Imagem da resolução'}</span>
          <span className="shrink-0 font-medium text-[#2D6A45]">Ampliar</span>
        </div>
      </button>
    </div>
  );
}
