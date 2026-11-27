import { useMemo, useState } from 'react';
import { FaqItem, RESOLUTION_STATUSES, ResolutionStatus } from '../types/faq';

const TOP_LIMIT = 10;

function matchesQuery(item: FaqItem, query: string): boolean {
  const haystack = [
    item.code,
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

// Busca, filtro de resolução e limite do Top 10 da tela de FAQ.
export function useFaqFilters(faqs: FaqItem[]) {
  const [searchQuery, setSearchQuery] = useState('');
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
      return !query || matchesQuery(item, query);
    });
    return [...filtered].sort((a, b) => {
      if (b.askCount !== a.askCount) return b.askCount - a.askCount;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [faqs, resolutionFilter, searchQuery]);

  const displayed = !showAll && matching.length > TOP_LIMIT ? matching.slice(0, TOP_LIMIT) : matching;
  const hasActiveFilters = resolutionFilter !== 'Todos' || searchQuery.trim().length > 0;

  const clearFilters = () => {
    setResolutionFilter('Todos');
    setSearchQuery('');
  };

  return {
    searchQuery,
    setSearchQuery,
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
