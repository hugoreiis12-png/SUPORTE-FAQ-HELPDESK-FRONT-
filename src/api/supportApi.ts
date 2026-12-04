import { ResolutionStatus } from '../types/faq';
import { HelpDeskTicket, TicketStatus } from '../types/helpdesk';
import { PagedDto, SupportTicketDto } from './dto';
import { isPreview } from './hostConfig';
import { postJson, request } from './http';
import { toHelpDeskTicket } from './mappers';
import { fetchAllPages } from './paging';
import { getMe } from './sessionApi';

const TICKET_PAGE_SIZE = 100;
const REOPEN_REASON = 'Reaberto pelo suporte.';

export async function listSupportTickets(): Promise<HelpDeskTicket[]> {
  if (isPreview()) return [];
  const dtos = await fetchAllPages<SupportTicketDto>((cursor) =>
    request<PagedDto<SupportTicketDto>>(`/api/v1/support/tickets?pageSize=${TICKET_PAGE_SIZE}${cursor}`)
  );
  return dtos.map(toHelpDeskTicket);
}

export async function getSupportTicket(ticketId: string): Promise<HelpDeskTicket> {
  return toHelpDeskTicket(await request<SupportTicketDto>(`/api/v1/support/tickets/${encodeURIComponent(ticketId)}`));
}

// Antes de gravar, confirma que a sessão ainda é aceita pelo servidor.
async function confirmSession(): Promise<void> {
  await getMe();
}

// O servidor valida a máquina de estados; transição inválida volta como erro 422 com mensagem.
export async function changeTicketStatus(ticketId: string, target: TicketStatus, current: TicketStatus): Promise<void> {
  await confirmSession();
  return postJson<void>(`/api/v1/tickets/${encodeURIComponent(ticketId)}/transitions`, {
    targetStatus: target,
    reason: current === 'Resolvido' ? REOPEN_REASON : null,
  });
}

export async function addTicketMessage(ticketId: string, body: string, isInternalNote: boolean): Promise<{ id: string }> {
  await confirmSession();
  return postJson<{ id: string }>(`/api/v1/tickets/${encodeURIComponent(ticketId)}/messages`, {
    body,
    visibility: isInternalNote ? 'Internal' : 'Public',
  });
}

// resolutionAttachmentId: imagem opcional já enviada ao chamado (uploadTicketImage).
export async function publishResolution(
  ticketId: string,
  resolutionSummary: string,
  faqStatus: ResolutionStatus,
  idempotencyKey: string,
  resolutionAttachmentId?: string
): Promise<HelpDeskTicket> {
  await confirmSession();
  const dto = await postJson<SupportTicketDto>(`/api/v1/support/tickets/${encodeURIComponent(ticketId)}/resolution`, {
    resolutionSummary,
    faqStatus,
    idempotencyKey,
    resolutionAttachmentId: resolutionAttachmentId ?? null,
  });
  return toHelpDeskTicket(dto);
}
