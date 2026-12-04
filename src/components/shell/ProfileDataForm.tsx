import { ChangeEvent, FormEvent, useState } from 'react';
import { messageOf } from '../../api/http';
import { ProfileDraft, ProfileErrors, validateProfile } from '../../lib/profileValidation';

interface ProfileDataFormProps {
  initial: ProfileDraft;
  onSave: (draft: ProfileDraft) => Promise<void>;
  onCancel?: () => void;
}

export const PROFILE_FIELD_CLASS =
  'mt-1.5 w-full rounded-xl border bg-[#F6F6EE] px-3.5 py-2 text-sm text-[#1E2B22] focus:outline-none';

const ERROR_TEXT_CLASS = 'mt-1 text-[11px] font-medium text-[#DC2626]';

// Nome e celular corrigidos pelo próprio usuário. Valida antes de enviar e mostra o erro do servidor se falhar.
export function ProfileDataForm({ initial, onSave, onCancel }: ProfileDataFormProps) {
  const [draft, setDraft] = useState<ProfileDraft>(initial);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleChange = (field: keyof ProfileDraft) => (event: ChangeEvent<HTMLInputElement>) => {
    setDraft((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateProfile(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setSaveError(null);
    try {
      await onSave({ name: draft.name.trim(), phone: draft.phone.trim() });
    } catch (failure) {
      setSaveError(messageOf(failure));
      setSaving(false);
    }
  };

  const fieldBorder = (error?: string) => (error ? 'border-[#DC2626]' : 'border-[#D6DCC8]');

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4" aria-label="Editar nome e celular">
      <div>
        <label htmlFor="profile-edit-name" className="block text-xs font-semibold text-[#1E2B22]">
          Nome completo
        </label>
        <input
          id="profile-edit-name"
          type="text"
          autoComplete="name"
          value={draft.name}
          onChange={handleChange('name')}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'profile-edit-name-error' : undefined}
          className={`${PROFILE_FIELD_CLASS} ${fieldBorder(errors.name)}`}
        />
        {errors.name && (
          <p id="profile-edit-name-error" className={ERROR_TEXT_CLASS}>
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="profile-edit-phone" className="block text-xs font-semibold text-[#1E2B22]">
          Celular com DDD (usado nos avisos do chamado)
        </label>
        <input
          id="profile-edit-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="(21) 99999-9999"
          value={draft.phone}
          onChange={handleChange('phone')}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'profile-edit-phone-error' : undefined}
          className={`${PROFILE_FIELD_CLASS} ${fieldBorder(errors.phone)}`}
        />
        {errors.phone && (
          <p id="profile-edit-phone-error" className={ERROR_TEXT_CLASS}>
            {errors.phone}
          </p>
        )}
      </div>

      {saveError && (
        <p role="alert" className={ERROR_TEXT_CLASS}>
          Não foi possível salvar: {saveError}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 border-t border-[#D6DCC8] pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#D6DCC8] bg-white px-3.5 py-2 text-xs font-medium text-[#1E2B22] hover:border-[#2D6A45]"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#2D6A45] px-4 py-2 text-xs font-semibold text-[#F9FAF5] hover:bg-[#245a3a] disabled:opacity-60"
        >
          {saving ? 'Salvando…' : 'Salvar cadastro'}
        </button>
      </div>
    </form>
  );
}
