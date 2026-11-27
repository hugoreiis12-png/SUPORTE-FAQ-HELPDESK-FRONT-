import { motion } from 'motion/react';
import { ChevronDown, ChevronUp, FileQuestion, HelpCircle } from 'lucide-react';
import { FaqItem } from '../../types/faq';
import { FaqSplitPane } from '../FaqSplitPane';

interface FaqListSectionProps {
  displayedFaqs: FaqItem[];
  totalMatching: number;
  showAll: boolean;
  hasActiveFilters: boolean;
  selectedId: string | null;
  upvotedIds: string[];
  onSelect: (id: string) => void;
  onUpvote: (id: string) => void;
  onOpenImage: (url: string, title: string) => void;
  onToggleShowAll: () => void;
  onClearFilters: () => void;
  onCreate: () => void;
}

const TOP_LIMIT = 10;
const EASE = [0.16, 1, 0.3, 1] as const;

export function FaqListSection({
  displayedFaqs,
  totalMatching,
  showAll,
  hasActiveFilters,
  selectedId,
  upvotedIds,
  onSelect,
  onUpvote,
  onOpenImage,
  onToggleShowAll,
  onClearFilters,
  onCreate,
}: FaqListSectionProps) {
  const canToggle = totalMatching > TOP_LIMIT;

  return (
    <section id="lista-faqs" className="mt-7">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.45, ease: EASE }}
        className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#D6DCC8] pb-3"
      >
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#11140d]">
            {showAll ? 'Top 10 e Demais FAQs' : 'Top 10 FAQs Mais Perguntados'}
          </h2>
          <p className="mt-0.5 tabular-nums text-xs text-[#5E6B60]">
            Exibindo {displayedFaqs.length} de {totalMatching}{' '}
            {totalMatching === 1 ? 'registro' : 'registros'}
            {hasActiveFilters ? ' no Top 10 filtrado' : ''}
          </p>
        </div>

        {canToggle && (
          <button
            type="button"
            onClick={onToggleShowAll}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D6DCC8] bg-[#FDFDF9] px-3 py-1.5 text-xs font-semibold text-[#2D6A45] transition-colors hover:border-[#2D6A45] hover:bg-[#EDF3EE]"
          >
            {showAll ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Mostrar Top 10
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Ver todos ({totalMatching})
              </>
            )}
          </button>
        )}
      </motion.div>

      {displayedFaqs.length === 0 ? (
        <div className="rounded-2xl border border-[#D6DCC8] bg-[#FDFDF9] px-6 py-12 text-center">
          <FileQuestion className="mx-auto h-10 w-10 text-[#5E6B60]" />
          <h3 className="mt-3 text-base font-semibold text-[#11140d]">
            Nenhum FAQ encontrado para esse filtro
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#5E6B60]">
            Tente alterar o status de resolução, limpar a busca ou registre esta dúvida na central.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-xl border border-[#D6DCC8] bg-white px-4 py-2 text-sm font-medium text-[#1E2B22] hover:border-[#2D6A45]"
            >
              Limpar filtros
            </button>
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2D6A45] px-4 py-2 text-sm font-semibold text-[#F9FAF5] hover:bg-[#245a3a]"
            >
              <HelpCircle className="h-4 w-4" />
              Não encontrou sua resposta?
            </button>
          </div>
        </div>
      ) : (
        <FaqSplitPane
          items={displayedFaqs}
          selectedId={selectedId}
          onSelect={onSelect}
          showRankNumbers={true}
          onUpvote={onUpvote}
          onOpenImage={onOpenImage}
          upvotedIds={upvotedIds}
        />
      )}

      {canToggle && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: EASE }}
          className="mt-6 flex items-center justify-center border-t border-[#D6DCC8] pt-6"
        >
          <button
            type="button"
            onClick={onToggleShowAll}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-[#D6DCC8] bg-[#FDFDF9] px-6 py-3 text-sm font-semibold text-[#1E2B22] transition-colors hover:border-[#2D6A45] hover:bg-[#EDF3EE] hover:text-[#2D6A45]"
          >
            {showAll ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Recolher para o Top 10 mais perguntados
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Ver mais — Listar todos os {totalMatching} FAQs
              </>
            )}
          </button>
        </motion.div>
      )}
    </section>
  );
}
