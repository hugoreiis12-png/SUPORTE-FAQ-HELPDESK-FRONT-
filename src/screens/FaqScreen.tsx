import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { HelpCircle } from 'lucide-react';
import { CreateFaqModal } from '../components/CreateFaqModal';
import { FaqFilterBar } from '../components/faq/FaqFilterBar';
import { FaqHeroSection } from '../components/faq/FaqHeroSection';
import { FaqListSection } from '../components/faq/FaqListSection';
import { ProfileCompletionBanner } from '../components/faq/ProfileCompletionBanner';
import { AppFooter } from '../components/shell/AppFooter';
import { AppHeader } from '../components/shell/AppHeader';
import { DataStateBanner } from '../components/shell/DataStateBanner';
import { ImageLightbox, LightboxImage } from '../components/shell/ImageLightbox';
import { ProfileModal } from '../components/shell/ProfileModal';
import { SessionGate } from '../components/shell/SessionGate';
import { ToastBanner } from '../components/shell/ToastBanner';
import { isProfileComplete } from '../lib/profileValidation';
import { NewFaqInput } from '../types/faq';
import { useFaqFilters } from '../state/useFaqFilters';
import { useFaqs } from '../state/useFaqs';
import { useProfileActions } from '../state/useProfileActions';
import { useSession } from '../state/useSession';
import { useToast } from '../state/useToast';

const GATE_BADGE = 'Central de FAQ';

function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Tela 1: Central de FAQ. Página independente; não há atalho para o Help Desk.
export function FaqScreen() {
  const session = useSession();
  const toast = useToast();
  const isReady = session.state.status === 'ready';
  const store = useFaqs(isReady, toast.notify);
  const profile = useProfileActions(session, toast.notify);
  const filters = useFaqFilters(store.faqs);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileStartsEditing, setProfileStartsEditing] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);

  if (session.state.status !== 'ready') {
    return <SessionGate state={session.state} badge={GATE_BADGE} onRetry={session.retry} />;
  }

  const { user } = session.state;
  const activeId = selectedId ?? store.faqs[0]?.id ?? null;
  const profileComplete = isProfileComplete({ name: user.name, phone: user.phone });

  const openProfile = (editing: boolean) => {
    setProfileStartsEditing(editing);
    setIsProfileOpen(true);
  };

  // A dúvida abre um chamado que avisa o solicitante pelo celular: sem cadastro completo, ela não é registrada.
  const requestCreate = () => {
    if (!profileComplete) {
      toast.notify('Complete seu cadastro (nome e celular) antes de registrar uma dúvida.');
      openProfile(true);
      return;
    }
    setIsCreateOpen(true);
  };

  const handleCreate = async (input: NewFaqInput): Promise<boolean> => {
    const created = await store.createFaq(input);
    if (!created) return false;
    filters.clearFilters();
    filters.setShowAll(true);
    setSelectedId(created.id);
    scrollToSection('lista-faqs');
    return true;
  };

  const showSection = (sectionId: string, expandAll?: boolean) => {
    if (typeof expandAll === 'boolean') filters.setShowAll(expandAll);
    scrollToSection(sectionId);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F6F6EE] text-[#1E2B22]">
        <AppHeader
          navLabel="Navegação principal do FAQ"
          navItems={[
            { label: 'Início', onClick: () => showSection('entrada-faq') },
            { label: 'Resoluções', onClick: () => showSection('filtros-resolucao') },
            { label: 'Top 10', onClick: () => showSection('lista-faqs', false) },
            { label: 'Todos os FAQs', onClick: () => showSection('lista-faqs', true) },
          ]}
          action={{
            label: 'Não encontrou sua resposta?',
            compactLabel: 'Nova dúvida',
            icon: <HelpCircle className="h-4 w-4" />,
            onClick: requestCreate,
          }}
          user={user}
          onOpenProfile={() => openProfile(false)}
        />

        {toast.message && <ToastBanner message={toast.message} onClose={toast.dismiss} />}

        <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
          {!profileComplete && <ProfileCompletionBanner onComplete={() => openProfile(true)} />}
          <FaqHeroSection
            searchQuery={filters.searchQuery}
            onSearchChange={filters.setSearchQuery}
            onCreate={requestCreate}
            faqCount={store.faqs.length}
            resolvedCount={filters.counts['Resolvido'] ?? 0}
            openCount={(filters.counts['Pendente'] ?? 0) + (filters.counts['Em Análise'] ?? 0)}
          />
          <DataStateBanner
            status={store.status}
            error={store.error}
            loadingLabel="Carregando perguntas frequentes…"
            onRetry={store.reload}
          />
          <FaqFilterBar
            resolutionFilter={filters.resolutionFilter}
            codeQuery={filters.codeQuery}
            counts={filters.counts}
            hasActiveFilters={filters.hasActiveFilters}
            onSelect={filters.setResolutionFilter}
            onCodeChange={filters.setCodeQuery}
            onClear={filters.clearFilters}
          />
          <FaqListSection
            displayedFaqs={filters.displayed}
            totalMatching={filters.matching.length}
            showAll={filters.showAll}
            hasActiveFilters={filters.hasActiveFilters}
            selectedId={activeId}
            upvotedIds={store.upvotedIds}
            onSelect={setSelectedId}
            onUpvote={(id) => void store.upvote(id)}
            onOpenImage={(url, title) => setLightbox({ url, title })}
            onToggleShowAll={() => filters.setShowAll((prev) => !prev)}
            onClearFilters={filters.clearFilters}
            onCreate={requestCreate}
          />
        </main>

        <AppFooter description="Central de FAQ" />

        <CreateFaqModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleCreate}
        />
        {isProfileOpen && (
          <ProfileModal
            user={user}
            onClose={() => setIsProfileOpen(false)}
            onLogout={profile.logout}
            onPhotoSelected={profile.uploadPhoto}
            onRemovePhoto={profile.removePhoto}
            onSaveProfile={profile.saveProfile}
            startEditing={profileStartsEditing}
          />
        )}
        {lightbox && <ImageLightbox image={lightbox} onClose={() => setLightbox(null)} />}
      </div>
    </MotionConfig>
  );
}
