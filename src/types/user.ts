// Identidade vem do token do Bubble (GET /api/v1/me). Nada de usuário de demonstração.
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  unit: string;
  isSupportAgent: boolean;
  photoUrl?: string;
}
