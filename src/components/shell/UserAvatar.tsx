import { User } from 'lucide-react';
import { userInitials } from '../../lib/userInitials';
import { UserProfile } from '../../types/user';

interface UserAvatarProps {
  user: UserProfile;
  iconClass: string;
  initialsClass: string;
}

// Foto escolhida pelo usuário; sem foto, as iniciais do nome da conta; sem nome, o ícone.
export function UserAvatar({ user, iconClass, initialsClass }: UserAvatarProps) {
  if (user.photoUrl) {
    return <img src={user.photoUrl} alt={user.name} className="h-full w-full object-cover" />;
  }
  const initials = userInitials(user.name);
  if (!initials) return <User className={iconClass} />;
  return <span className={`font-semibold leading-none ${initialsClass}`}>{initials}</span>;
}
