import { UserProfile } from '../../types/user';

interface UserIdentityProps {
  user: UserProfile;
}

// Nome e celular de quem está logado. Sem celular cadastrado, o aviso por WhatsApp não sai: mostra em vermelho.
export function UserIdentity({ user }: UserIdentityProps) {
  const hasPhone = user.phone.trim().length > 0;
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-xs text-[#5E6B60]">
      <span className={`truncate font-semibold ${user.name ? 'text-[#1E2B22]' : 'text-[#DC2626]'}`}>
        {user.name || 'Nome não cadastrado'}
      </span>
      <span aria-hidden="true">·</span>
      <span className={`shrink-0 whitespace-nowrap ${hasPhone ? '' : 'text-[#DC2626]'}`}>
        {hasPhone ? user.phone : 'Celular não cadastrado'}
      </span>
    </p>
  );
}
