import { motion } from 'motion/react';
import { ListFilter, RotateCcw } from 'lucide-react';
import { RESOLUTION_STATUSES, ResolutionStatus } from '../../types/faq';

interface FaqFilterBarProps {
  resolutionFilter: ResolutionStatus | 'Todos';
  codeQuery: string;
  counts: Record<string, number>;
  hasActiveFilters: boolean;
  onSelect: (status: ResolutionStatus | 'Todos') => void;
  onCodeChange: (code: string) => void;
  onClear: () => void;
}

export function FaqFilterBar({
  resolutionFilter,
  codeQuery,
  counts,
  hasActiveFilters,
  onSelect,
  onCodeChange,
  onClear,
}: FaqFilterBarProps) {
  return (
    <motion.section
      id="filtros-resolucao"
      aria-label="Filtros de resolução"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#D6DCC8] bg-[#FDFDF9] p-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#5E6B60]">
              <ListFilter className="h-3.5 w-3.5" />
              Resolução:
            </span>
            {(['Todos', ...RESOLUTION_STATUSES] as const).map((status) => {
              const active = resolutionFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onSelect(status)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#2D6A45] text-[#F9FAF5]'
                      : 'text-[#1E2B22] hover:bg-[#EDF3EE] hover:text-[#2D6A45]'
                  }`}
                >
                  <span>{status}</span>
                  <span className={`tabular-nums ${active ? 'text-[#F9FAF5]/85' : 'text-[#5E6B60]'}`}>
                    {counts[status] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-[#D6DCC8] bg-[#FDFDF9] px-3 py-2 text-xs font-semibold text-[#5E6B60] focus-within:border-[#2D6A45]">
            Código do FAQ ou do chamado:
            <input
              type="text"
              value={codeQuery}
              onChange={(event) => onCodeChange(event.target.value)}
              placeholder="FAQ-07 ou chamado"
              autoComplete="off"
              spellCheck={false}
              className="w-40 bg-transparent font-normal text-[#1E2B22] placeholder:text-[#5E6B60]/70 focus:outline-none"
            />
          </label>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D6DCC8] bg-[#FDFDF9] px-3.5 py-2 text-xs font-medium text-[#1E2B22] transition-colors hover:border-[#2D6A45] hover:text-[#2D6A45]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar filtros
          </button>
        )}
      </div>
    </motion.section>
  );
}
