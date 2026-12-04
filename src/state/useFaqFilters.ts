import { useMemo, useState } from 'react';
import { FaqItem, RESOLUTION_STATUSES, ResolutionStatus } from '../types/faq';

const TOP_LIMIT = 10;

function matchesQuery(item: FaqItem, query: string): boolean {
  const haystack = [
    item.code,
    item.ticketCode,
    item.title,
    item.problemDescription,
    item.problemField,
    item.specificScreen,
    item.bugType,
    item.bugSubType,
    item.resolutionText,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

// Sem pontuação nem caixa: "faq-07", "FAQ 07" e "07" encontram "FAQ-07".
function normalizeCode(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Casa com o código do FAQ (FAQ-NN) ou com o código do chamado vinculado.
function matchesCode(item: FaqItem, codeQuery: string): boolean {
  const wanted = normalizeCode(codeQuery);
  return !wanted || normalizeCode(item.code).includes(wanted) || normalizeCode(item.ticketCode).includes(wanted);
}

// Busca, filtro de resolução, código (FAQ ou chamado) e limite do Top 10 da tela de FAQ.
export function useFaqFilters(faqs: FaqItem[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [codeQuery, setCodeQuery] = useState('');
  const [resolutionFilter, setResolutionFilter] = useState<ResolutionStatus | 'Todos'>('Todos');
  const [showAll, setShowAll] = useState(false);

  const counts = useMemo(() => {
    const result: Record<string, number> = { Todos: faqs.length };
    RESOLUTION_STATUSES.forEach((status) => {
      result[status] = faqs.filter((f) => f.resolutionStatus === status).length;
    });
    return result;
  }, [faqs]);

  const matching = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = faqs.filter((item) => {
      if (resolutionFilter !== 'Todos' && item.resolutionStatus !== resolutionFilter) return false;
      if (!matchesCode(item, codeQuery)) return false;
      return !query || matchesQuery(item, query);
    });
    return [...filtered].sort((a, b) => {
      if (b.askCount !== a.askCount) return b.askCount - a.askCount;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [faqs, resolutionFilter, searchQuery, codeQuery]);

  const displayed = !showAll && matching.length > TOP_LIMIT ? matching.slice(0, TOP_LIMIT) : matching;
  const hasActiveFilters =
    resolutionFilter !== 'Todos' || searchQuery.trim().length > 0 || codeQuery.trim().length > 0;

  const clearFilters = () => {
    setResolutionFilter('Todos');
    setSearchQuery('');
    setCodeQuery('');
  };

  return {
    searchQuery,
    setSearchQuery,
    codeQuery,
    setCodeQuery,
    resolutionFilter,
    setResolutionFilter,
    showAll,
    setShowAll,
    counts,
    matching,
    displayed,
    hasActiveFilters,
    clearFilters,
  };
}
