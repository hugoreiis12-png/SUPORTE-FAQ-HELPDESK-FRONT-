import { useCallback, useEffect, useState } from 'react';
import { MeDto } from '../api/dto';
import { isPreview, previewUser } from '../api/hostConfig';
import { messageOf } from '../api/http';
import { getMe, updateProfile } from '../api/sessionApi';
import { ProfileDraft } from '../lib/profileValidation';
import { UserProfile } from '../types/user';
import { acceptSessionToken, startSessionBridge } from './sessionBridge';

export type SessionState =
  | { status: 'connecting' }
  | { status: 'error'; message: string }
  | { status: 'ready'; user: UserProfile };

const PHOTO_KEY_PREFIX = 'comprove_profile_photo_v1_';

// A foto é preferência de quem vê (por usuário, neste navegador); o servidor não guarda foto.
function readPhoto(userId: string): string | undefined {
  try {
    return window.localStorage.getItem(PHOTO_KEY_PREFIX + userId) ?? undefined;
  } catch {
    return undefined;
  }
}

export function writePhoto(userId: string, photoUrl: string | undefined): void {
  try {
    if (photoUrl) window.localStorage.setItem(PHOTO_KEY_PREFIX + userId, photoUrl);
    else window.localStorage.removeItem(PHOTO_KEY_PREFIX + userId);
  } catch {
    // Armazenamento bloqueado ou cheio: a foto vale só nesta sessão.
  }
}

// Na prévia não há servidor: o usuário vem da configuração da página.
async function loadUser(): Promise<MeDto> {
  if (isPreview()) return previewUser();
  await startSessionBridge();
  return getMe();
}

// Sem nome cadastrado o campo fica vazio (nunca o código interno do usuário); a tela pede o cadastro.
function toProfile(me: MeDto): UserProfile {
  return {
    id: me.userId,
    name: me.name?.trim() ?? '',
    email: me.email ?? '',
    unit: me.unit ?? '',
    phone: me.phone ?? '',
    isSupportAgent: me.isSupportAgent,
    photoUrl: readPhoto(me.userId),
  };
}

export function useSession() {
  const [state, setState] = useState<SessionState>({ status: 'connecting' });

  const connect = useCallback(async () => {
    setState({ status: 'connecting' });
    try {
      setState({ status: 'ready', user: toProfile(await loadUser()) });
    } catch (error) {
      setState({ status: 'error', message: messageOf(error) });
    }
  }, []);

  useEffect(() => {
    void connect();
  }, [connect]);

  const setPhoto = useCallback((photoUrl: string | undefined) => {
    setState((prev) => {
      if (prev.status !== 'ready') return prev;
      writePhoto(prev.user.id, photoUrl);
      return { status: 'ready', user: { ...prev.user, photoUrl } };
    });
  }, []);

  // Grava nome e celular no cadastro; o token novo já vale para as próximas chamadas.
  const saveProfile = useCallback(async (draft: ProfileDraft) => {
    const issued = await updateProfile(draft.name.trim(), draft.phone);
    acceptSessionToken(issued.token);
    const me = await getMe();
    setState((prev) => (prev.status === 'ready' ? { status: 'ready', user: { ...toProfile(me), photoUrl: prev.user.photoUrl } } : prev));
  }, []);

  return { state, retry: connect, setPhoto, saveProfile };
}

export type Session = ReturnType<typeof useSession>;
