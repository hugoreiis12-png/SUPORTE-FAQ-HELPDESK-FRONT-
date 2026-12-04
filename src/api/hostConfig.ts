// Configuração opcional definida pela página que hospeda o front (elemento HTML do Bubble).
import { MeDto } from './dto';

interface HostConfig {
  apiUrl?: string;
  token?: string;
  carregarLista?: boolean;
}

interface HostUser {
  userId?: string;
  name?: string;
  email?: string;
  unit?: string;
}

type HostWindow = Window & {
  COMPROVE_CONFIG?: HostConfig;
  COMPROVE_USER?: HostUser;
  COMPROVE_ADMIN?: string;
};

const PREVIEW_ADMIN_VALUE = 'sim';

export const PREVIEW_MESSAGE = 'Modo prévia: o servidor está desligado (carregarLista: false).';

// Página de outra origem não deixa ler as variáveis: nesse caso vale como "sem configuração".
function hostWindow(): HostWindow {
  try {
    void (window.parent as HostWindow).COMPROVE_CONFIG;
    return window.parent as HostWindow;
  } catch {
    return window as HostWindow;
  }
}

export function hostApiUrl(): string | undefined {
  return hostWindow().COMPROVE_CONFIG?.apiUrl?.trim() || undefined;
}

// Token fixo é só para teste: não se renova e fica visível na página.
export function hostToken(): string | undefined {
  return hostWindow().COMPROVE_CONFIG?.token?.trim() || undefined;
}

// Prévia = há configuração da página e carregarLista não foi ligado. Sem configuração, vale o modo real.
export function isPreview(): boolean {
  const config = hostWindow().COMPROVE_CONFIG;
  return config !== undefined && config.carregarLista !== true;
}

// Só controla o que a tela mostra na prévia; no modo real quem decide o acesso é a API.
export function previewUser(): MeDto {
  const host = hostWindow();
  const user = host.COMPROVE_USER ?? {};
  return {
    userId: user.userId || 'previa',
    tenantId: '',
    name: user.name || 'Usuário Comprove',
    email: user.email ?? null,
    unit: user.unit ?? null,
    phone: null,
    roles: [],
    isSupportAgent: host.COMPROVE_ADMIN === PREVIEW_ADMIN_VALUE,
  };
}
