import { MeDto } from './dto';
import { request } from './http';

export function getMe(): Promise<MeDto> {
  return request<MeDto>('/api/v1/me');
}
