import { MeDto, SessionTokenDto } from './dto';
import { putJson, request } from './http';

export function getMe(): Promise<MeDto> {
  return request<MeDto>('/api/v1/me');
}

// O servidor grava nome e celular no cadastro do Bubble e devolve um token novo com os dados corrigidos.
export function updateProfile(name: string, phone: string): Promise<SessionTokenDto> {
  return putJson<SessionTokenDto>('/api/v1/me/profile', { name, phone });
}
