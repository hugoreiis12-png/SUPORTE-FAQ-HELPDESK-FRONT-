import type { ComproveScreen } from '../data/comproveScreens';

const VERSION_SEGMENT = /^\/(version-[^/]+)(?=\/|$)/;

// Mantém a versão do app (/version-test) e os parâmetros da sessão (cpf, logado) que os menus do Comprove repassam.
export function bubblePageUrl(currentUrl: string, slug: string): string {
  const url = new URL(currentUrl);
  const version = url.pathname.match(VERSION_SEGMENT)?.[1];
  url.pathname = version ? `/${version}/${slug}` : `/${slug}`;
  url.hash = '';
  return url.toString();
}

// O front roda em iframes da mesma origem do Bubble; fora dele (dev local) não há para onde ir.
export function openBubblePage(screen: ComproveScreen): boolean {
  const host = window.top;
  if (!host || host === window) return false;
  try {
    host.location.assign(bubblePageUrl(host.location.href, screen.slug));
    return true;
  } catch {
    return false;
  }
}
