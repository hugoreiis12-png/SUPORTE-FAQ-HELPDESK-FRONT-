import type { ComproveScreen } from '../data/comproveScreens';

const MSG_NAVIGATE = 'helpdesk:navigate';

// Quem navega é o Bubble (workflow da página); o front só pede, pela mesma ponte da sessão.
export function openBubblePage(screen: ComproveScreen): boolean {
  const host = window.parent;
  if (!host || host === window) return false;
  host.postMessage({ type: MSG_NAVIGATE, slug: screen.slug }, window.origin);
  return true;
}
