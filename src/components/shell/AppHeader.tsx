import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Camera } from 'lucide-react';
import { UserProfile } from '../../types/user';
import { BrandLogo } from './BrandLogo';
import { UserAvatar } from './UserAvatar';
import { UserIdentity } from './UserIdentity';

export interface HeaderNavItem {
  label: string;
  onClick: () => void;
  current?: boolean;
}

export interface HeaderAction {
  label: string;
  compactLabel: string;
  icon: ReactNode;
  onClick: () => void;
}

interface AppHeaderProps {
  navLabel: string;
  navItems: HeaderNavItem[];
  action?: HeaderAction;
  // Controle opcional à esquerda da marca (ex.: abrir a barra lateral).
  leading?: ReactNode;
  // Largura máxima do conteúdo do cabeçalho; deve acompanhar a da tela.
  maxWidthClass?: string;
  user: UserProfile;
  onOpenProfile: () => void;
}

const NAV_LINK_BASE =
  'shrink-0 whitespace-nowrap transition-colors hover:text-[#11140d] hover:underline hover:underline-offset-4';
const NAV_LINK_CURRENT =
  'shrink-0 whitespace-nowrap font-semibold text-[#11140d] underline underline-offset-4';

// Cabeçalho de uma tela. Não há troca de tela aqui: FAQ e Help Desk são páginas independentes.
export function AppHeader({
  navLabel,
  navItems,
  action,
  leading,
  maxWidthClass = 'max-w-6xl',
  user,
  onOpenProfile,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D6DCC8] bg-[#FDFDF9]/90 backdrop-blur-md">
      <div
        className={`mx-auto flex ${maxWidthClass} items-center justify-between gap-4 px-4 py-3.5 sm:gap-8 sm:px-6`}
      >
        <div className="flex shrink-0 items-center gap-3">
          {leading}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A45]"
          >
            <BrandLogo sizeClass="h-7 w-7" fallbackTextClass="text-xs" />
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="text-base font-bold tracking-tight text-[#11140d]"
            >
              Comprove
            </motion.span>
          </button>
        </div>

        <nav
          aria-label={navLabel}
          className="hidden items-center gap-7 text-sm font-medium text-[#5E6B60] md:flex"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={item.current ? NAV_LINK_CURRENT : NAV_LINK_BASE}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#2D6A45] px-4 py-2 text-sm font-semibold text-[#F9FAF5] transition-colors hover:bg-[#245a3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A45]"
            >
              {action.icon}
              <span className="hidden lg:inline">{action.label}</span>
              <span className="lg:hidden">{action.compactLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenProfile}
            title="Perfil do usuário e foto"
            aria-label="Perfil do usuário e foto"
            className="group relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D6DCC8] bg-[#EDF3EE] text-[#2D6A45] transition-colors hover:border-[#2D6A45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A45]"
          >
            <UserAvatar user={user} iconClass="h-5 w-5" initialsClass="text-sm" />
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-[#11140d]/45 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Camera className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>

      <div className={`mx-auto flex ${maxWidthClass} justify-end px-4 pb-2 sm:px-6`}>
        <UserIdentity user={user} />
      </div>
    </header>
  );
}
