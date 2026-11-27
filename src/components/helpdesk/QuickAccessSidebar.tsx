import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import {
  COMPROVE_SCREENS,
  ComproveScreen,
  SCREEN_CATEGORIES,
  ScreenCategoryId,
} from '../../data/comproveScreens';

interface QuickAccessSidebarProps {
  open: boolean;
  onClose: () => void;
  // Ponto de ligação com o Bubble: recebe a tela escolhida (slug = nome da página).
  onNavigate: (screen: ComproveScreen) => void;
}

interface ScreenGroup {
  id: ScreenCategoryId;
  label: string;
  screens: ComproveScreen[];
}

const MOBILE_QUERY = '(max-width: 1023px)';

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function groupScreens(query: string): ScreenGroup[] {
  const needle = normalize(query.trim());
  return SCREEN_CATEGORIES.map((category) => ({
    ...category,
    screens: COMPROVE_SCREENS.filter(
      (screen) =>
        screen.category === category.id &&
        (!needle || normalize(`${screen.label} ${screen.slug}`).includes(needle))
    ),
  })).filter((group) => group.screens.length > 0);
}

export function QuickAccessSidebar({ open, onClose, onNavigate }: QuickAccessSidebarProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Partial<Record<ScreenCategoryId, boolean>>>({});

  const groups = useMemo(() => groupScreens(query), [query]);
  const isSearching = query.trim().length > 0;
  const visibleCount = groups.reduce((total, group) => total + group.screens.length, 0);

  // No celular a barra é uma gaveta: Esc fecha. No desktop ela é fixa e só o botão do cabeçalho a recolhe.
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && window.matchMedia(MOBILE_QUERY).matches) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const toggleGroup = (id: ScreenCategoryId) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleNavigate = (screen: ComproveScreen) => {
    onNavigate(screen);
    if (window.matchMedia(MOBILE_QUERY).matches) onClose();
  };

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#11140d]/45 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        id="quick-access-sidebar"
        aria-label="Acesso rápido às telas do Comprove"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-[#D6DCC8] bg-[#FDFDF9] transition-transform duration-200 lg:sticky lg:bottom-auto lg:top-[68px] lg:z-30 lg:h-[calc(100vh-68px)] lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full lg:hidden'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#D6DCC8] px-4 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-[#11140d]">Acesso rápido</h2>
            <p className="text-[11px] text-[#5E6B60]">Telas do Comprove</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar acesso rápido"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D6DCC8] text-[#1E2B22] hover:border-[#2D6A45] hover:text-[#2D6A45] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#D6DCC8] p-3">
          <label htmlFor="quick-access-search" className="sr-only">
            Buscar tela
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5E6B60]"
            />
            <input
              id="quick-access-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar tela..."
              className="h-9 w-full rounded-lg border border-[#D6DCC8] bg-white pl-8 pr-3 text-xs text-[#1E2B22] placeholder:text-[#5E6B60]/70 focus:border-[#2D6A45] focus:outline-none focus:ring-2 focus:ring-[#2D6A45]/20"
            />
          </div>
        </div>

        <nav aria-label="Telas por área" className="flex-1 overflow-y-auto p-2">
          {groups.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[#5E6B60]">
              Nenhuma tela encontrada para "{query.trim()}".
            </p>
          ) : (
            groups.map((group) => {
              const isOpen = isSearching || Boolean(expanded[group.id]);
              const Chevron = isOpen ? ChevronDown : ChevronRight;
              return (
                <section key={group.id} className="mb-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    aria-controls={`quick-access-${group.id}`}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#1E2B22] transition-colors hover:bg-[#EDF3EE]"
                  >
                    <span className="flex items-center gap-1.5">
                      <Chevron className="h-3.5 w-3.5 text-[#5E6B60]" />
                      {group.label}
                    </span>
                    <span className="tabular-nums text-[11px] font-medium text-[#5E6B60]">
                      {group.screens.length}
                    </span>
                  </button>

                  {isOpen && (
                    <ul id={`quick-access-${group.id}`} className="ml-3 border-l border-[#D6DCC8] py-1">
                      {group.screens.map((screen) => (
                        <li key={screen.slug}>
                          <button
                            type="button"
                            onClick={() => handleNavigate(screen)}
                            title={screen.slug}
                            className="block w-full rounded-md px-3 py-1.5 text-left text-xs text-[#1E2B22] transition-colors hover:bg-[#EDF3EE] hover:text-[#2D6A45] focus-visible:outline-2 focus-visible:outline-[#2D6A45]"
                          >
                            {screen.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })
          )}
        </nav>

        <p className="border-t border-[#D6DCC8] px-4 py-2.5 text-[11px] text-[#5E6B60]">
          {visibleCount} {visibleCount === 1 ? 'tela' : 'telas'}{' '}
          {isSearching ? (visibleCount === 1 ? 'encontrada' : 'encontradas') : (visibleCount === 1 ? 'disponível' : 'disponíveis')}
        </p>
      </aside>
    </>
  );
}
