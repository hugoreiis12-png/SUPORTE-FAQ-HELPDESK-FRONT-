import { ProfileDraft } from '../lib/profileValidation';
import { notifyHostLogout } from './sessionBridge';
import { Session } from './useSession';
import { Notify } from './useToast';

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

// Nome e e-mail vêm da conta Comprove (token). Aqui só a foto (preferência local) e a saída da sessão.
export function useProfileActions(session: Session, notify: Notify) {
  const logout = () => notifyHostLogout();

  const uploadPhoto = (file: File) => {
    if (!file.type.startsWith('image/')) {
      notify('Selecione um arquivo de imagem válido (PNG, JPG ou WebP).');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      notify('A foto de perfil deve ter no máximo 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        session.setPhoto(reader.result);
        notify('Foto de perfil atualizada.');
      }
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => session.setPhoto(undefined);

  // Erros voltam para o formulário (ele mostra a mensagem); aqui só o aviso de sucesso.
  const saveProfile = async (draft: ProfileDraft) => {
    await session.saveProfile(draft);
    notify('Cadastro atualizado. Nome e celular passam a valer nos próximos chamados e avisos.');
  };

  return { logout, uploadPhoto, removePhoto, saveProfile };
}
