import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PanelLeft } from 'lucide-react';
import { ComproveScreen } from '../data/comproveScreens';
import { HelpDeskPage } from '../components/HelpDeskPage';
import { QuickAccessSidebar } from '../components/helpdesk/QuickAccessSidebar';
import { AppFooter } from '../components/shell/AppFooter';
import { AppHeader } from '../components/shell/AppHeader';
import { DataStateBanner } from '../components/shell/DataStateBanner';
import { ImageLightbox, LightboxImage } from '../components/shell/ImageLightbox';
import { ProfileModal } from '../components/shell/ProfileModal';
import { AccessDeniedNotice, SessionGate } from '../components/shell/SessionGate';
import { ToastBanner } from '../components/shell/ToastBanner';
import { useProfileActions } from '../state/useProfileActions';
import { useSession } from '../state/useSession';
import { useSupportTickets } from '../state/useSupportTickets';
import { useToast } from '../state/useToast';

const GATE_BADGE = 'Help Desk';
const DESKTOP_QUERY = '(min-width: 1024px)';

// Tela 2: Help Desk (atendimento). Página independente; não abre chamados nem leva ao FAQ.
export function HelpDeskScreen() {
  const session = useSession();
  const toast = useToast();
  const isAgent = session.state.status === 'ready' && session.state.user.isSupportAgent;
  const store = useSupportTickets(isAgent, toast.notify);
  const profile = useProfileActions(session, toast.notify);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  // Aberta por padrão no desktop; no celular é uma gaveta que começa fechada.
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);

  // Ponto único de redirecionamento. No Bubble será trocado pela navegação real para a página `screen.slug`.
  const handleNavigateToScreen = (screen: ComproveScreen) => {
    toast.notify(`Redirecionamento para "${screen.label}" (${screen.slug}) será ligado no Bubble.`);
  };

  if (session.state.status !== 'ready') {
    return <SessionGate state={session.state} badge={GATE_BADGE} onRetry={session.retry} />;
  }
  if (!session.state.user.isSupportAgent) {
    return (
      <AccessDeniedNotice badge={GATE_BADGE} message="O Help Desk é exclusivo do time de suporte da Comprove." />
    );
  }

  const { user } = session.state;
  const activeTicketId = selectedTicketId ?? store.tickets[0]?.id ?? null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F6F6EE] text-[#1E2B22]">
        <AppHeader
          maxWidthClass="max-w-[88rem]"
          navLabel="Navegação principal do Help Desk"
          navItems={[
            {
              label: 'Chamados Help Desk',
              current: true,
              onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
            },
          ]}
          leading={
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              aria-label={isSidebarOpen ? 'Recolher acesso rápido' : 'Abrir acesso rápido'}
              aria-expanded={isSidebarOpen}
              aria-controls="quick-access-sidebar"
              title="Acesso rápido às telas do Comprove"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A45] ${
                isSidebarOpen
                  ? 'border-[#2D6A45] bg-[#EDF3EE] text-[#2D6A45]'
                  : 'border-[#D6DCC8] bg-[#FDFDF9] text-[#1E2B22] hover:border-[#2D6A45] hover:text-[#2D6A45]'
              }`}
            >
              <PanelLeft className="h-5 w-5" />
            </button>
          }
          user={user}
          onOpenProfile={() => setIsProfileOpen(true)}
        />

        {toast.message && <ToastBanner message={toast.message} onClose={toast.dismiss} />}

        <div className="flex items-start">
          <QuickAccessSidebar
            open={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onNavigate={handleNavigateToScreen}
          />

          <div className="min-w-0 flex-1">
            <div className="px-4 pt-6 sm:px-6">
              <DataStateBanner
                status={store.status}
                error={store.error}
                loadingLabel="Carregando chamados…"
                onRetry={store.reload}
              />
            </div>
            <HelpDeskPage
              tickets={store.tickets}
              selectedTicketId={activeTicketId}
              onSelectTicket={setSelectedTicketId}
              onUpdateTicketStatus={(id, status) => void store.updateTicketStatus(id, status)}
              onAddMessage={(id, message, internal) => void store.addMessage(id, message, internal)}
              onResolveAndSyncFaq={(id, summary, status) => void store.resolveAndSyncFaq(id, summary, status)}
              onOpenImage={(url, title) => setLightbox({ url, title })}
            />
            <AppFooter description="Atendimento Help Desk" />
          </div>
        </div>

        {isProfileOpen && (
          <ProfileModal
            user={user}
            onClose={() => setIsProfileOpen(false)}
            onLogout={profile.logout}
            onPhotoSelected={profile.uploadPhoto}
            onRemovePhoto={profile.removePhoto}
          />
        )}
        {lightbox && <ImageLightbox image={lightbox} onClose={() => setLightbox(null)} />}
      </div>
    </MotionConfig>
  );
}
