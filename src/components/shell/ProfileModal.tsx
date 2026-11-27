import { ChangeEvent, useEffect, useRef } from 'react';
import { Camera, LogOut, Trash2, User, X } from 'lucide-react';
import { UserProfile } from '../../types/user';

interface ProfileModalProps {
  user: UserProfile;
  onClose: () => void;
  onLogout: () => void;
  onPhotoSelected: (file: File) => void;
  onRemovePhoto: () => void;
}

const FIELD_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#D6DCC8] bg-[#F6F6EE] px-3.5 py-2 text-sm text-[#1E2B22] focus:outline-none';

// Nome e e-mail vêm da conta Comprove e não são editáveis aqui; só a foto é preferência local.
export function ProfileModal({ user, onClose, onLogout, onPhotoSelected, onRemovePhoto }: ProfileModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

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
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                <User className="h-7 w-7" />
              )}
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
            <div>
              <label htmlFor="profile-name" className="block text-xs font-semibold text-[#1E2B22]">
                Nome
              </label>
              <input id="profile-name" type="text" readOnly value={user.name} className={FIELD_CLASS} />
            </div>
            <div>
              <label htmlFor="profile-email" className="block text-xs font-semibold text-[#1E2B22]">
                E-mail
              </label>
              <input id="profile-email" type="email" readOnly value={user.email} className={FIELD_CLASS} />
            </div>
            <p className="text-[11px] text-[#5E6B60]">Nome e e-mail vêm da sua conta Comprove.</p>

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
