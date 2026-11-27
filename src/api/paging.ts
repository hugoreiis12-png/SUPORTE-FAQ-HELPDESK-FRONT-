import { PagedDto } from './dto';

// Teto de páginas: protege contra um cursor que nunca termina.
const MAX_PAGES = 50;

// Percorre a paginação por cursor e junta os itens. `cursorParam` já vem pronto para anexar à query.
export async function fetchAllPages<T>(
  fetchPage: (cursorParam: string) => Promise<PagedDto<T>>
): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result: PagedDto<T> = await fetchPage(cursor ? `&cursor=${encodeURIComponent(cursor)}` : '');
    items.push(...result.items);
    if (!result.nextCursor) return items;
    cursor = result.nextCursor;
  }
  return items;
}
