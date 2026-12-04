import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Camera, LogOut, Pencil, Trash2, X } from 'lucide-react';
import { ProfileDraft, formatPhone, isProfileComplete } from '../../lib/profileValidation';
import { UserProfile } from '../../types/user';
import { PROFILE_FIELD_CLASS, ProfileDataForm } from './ProfileDataForm';
import { UserAvatar } from './UserAvatar';

interface ProfileModalProps {
  user: UserProfile;
  onClose: () => void;
  onLogout: () => void;
  onPhotoSelected: (file: File) => void;
  onRemovePhoto: () => void;
  onSaveProfile: (draft: ProfileDraft) => Promise<void>;
  startEditing?: boolean;
}

function ReadOnlyField({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[#1E2B22]">
        {label}
      </label>
      <input id={id} type="text" readOnly value={value} className={`${PROFILE_FIELD_CLASS} border-[#D6DCC8]`} />
    </div>
  );
}

// Foto é preferência local. Nome e celular podem ser corrigidos aqui; o e-mail vem da conta Comprove.
export function ProfileModal({
  user,
  onClose,
  onLogout,
  onPhotoSelected,
  onRemovePhoto,
  onSaveProfile,
  startEditing = false,
}: ProfileModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(startEditing);
  const profileOk = isProfileComplete({ name: user.name, phone: user.phone });

  const handleSave = async (draft: ProfileDraft) => {
    await onSaveProfile(draft);
    setIsEditing(false);
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onPhotoSelected(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11140d]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D6DCC8] bg-[#FDFDF9] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#D6DCC8] bg-[#F6F6EE] px-6 py-4">
          <div>
            <p className="text-xs font-semibold text-[#2D6A45]">Conta autenticada</p>
            <h2 id="profile-modal-title" className="text-lg font-semibold text-[#11140d]">
              Perfil do Usuário
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar perfil"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6DCC8] bg-[#FDFDF9] text-[#1E2B22] hover:border-[#2D6A45] hover:text-[#2D6A45]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-4 border-b border-[#D6DCC8] pb-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D6DCC8] bg-[#EDF3EE] text-[#2D6A45]">
              <UserAvatar user={user} iconClass="h-7 w-7" initialsClass="text-xl" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#11140d]">Foto de Perfil</p>
              <p className="mt-0.5 text-xs text-[#5E6B60]">PNG, JPG ou WebP até 4 MB</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2D6A45] px-3 py-1.5 text-xs font-semibold text-[#F9FAF5] hover:bg-[#245a3a]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {user.photoUrl ? 'Trocar foto' : 'Inserir foto'}
                </button>
                {user.photoUrl && (
                  <button
                    type="button"
                    onClick={onRemovePhoto}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DC2626]/30 bg-white px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remover
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="sr-only"
                aria-label="Selecionar foto do perfil"
              />
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {isEditing ? (
              <ProfileDataForm
                initial={{ name: user.name, phone: user.phone }}
                onSave={handleSave}
                onCancel={() => setIsEditing(false)}
              />
            ) : (
              <>
                <ReadOnlyField id="profile-name" label="Nome" value={user.name || 'Não cadastrado'} />
                <ReadOnlyField id="profile-email" label="E-mail" value={user.email} />
                <ReadOnlyField id="profile-phone" label="Celular" value={formatPhone(user.phone) || 'Não cadastrado'} />
                {!profileOk && (
                  <p role="status" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-[11px] font-medium text-[#991B1B]">
                    Cadastro incompleto. Sem nome e celular corretos, o aviso do chamado não chega a você.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#D6DCC8] bg-white px-3 py-1.5 text-xs font-medium text-[#1E2B22] hover:border-[#2D6A45] hover:text-[#2D6A45]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar nome e celular
                </button>
              </>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-[#D6DCC8] pt-4">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DC2626]/30 bg-white px-3.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair da conta
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
