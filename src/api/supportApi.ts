import { ResolutionStatus } from '../types/faq';
import { HelpDeskTicket, TicketStatus } from '../types/helpdesk';
import { PagedDto, SupportTicketDto } from './dto';
import { postJson, request } from './http';
import { toHelpDeskTicket } from './mappers';
import { fetchAllPages } from './paging';

const TICKET_PAGE_SIZE = 100;
const REOPEN_REASON = 'Reaberto pelo suporte.';

export async function listSupportTickets(): Promise<HelpDeskTicket[]> {
  const dtos = await fetchAllPages<SupportTicketDto>((cursor) =>
    request<PagedDto<SupportTicketDto>>(`/api/v1/support/tickets?pageSize=${TICKET_PAGE_SIZE}${cursor}`)
  );
  return dtos.map(toHelpDeskTicket);
}

export async function getSupportTicket(ticketId: string): Promise<HelpDeskTicket> {
  return toHelpDeskTicket(await request<SupportTicketDto>(`/api/v1/support/tickets/${encodeURIComponent(ticketId)}`));
}

// O servidor valida a máquina de estados; transição inválida volta como erro 422 com mensagem.
export function changeTicketStatus(ticketId: string, target: TicketStatus, current: TicketStatus): Promise<void> {
  return postJson<void>(`/api/v1/tickets/${encodeURIComponent(ticketId)}/transitions`, {
    targetStatus: target,
    reason: current === 'Resolvido' ? REOPEN_REASON : null,
  });
}

export function addTicketMessage(ticketId: string, body: string, isInternalNote: boolean): Promise<{ id: string }> {
  return postJson<{ id: string }>(`/api/v1/tickets/${encodeURIComponent(ticketId)}/messages`, {
    body,
    visibility: isInternalNote ? 'Internal' : 'Public',
  });
}

export async function publishResolution(
  ticketId: string,
  resolutionSummary: string,
  faqStatus: ResolutionStatus,
  idempotencyKey: string
): Promise<HelpDeskTicket> {
  const dto = await postJson<SupportTicketDto>(`/api/v1/support/tickets/${encodeURIComponent(ticketId)}/resolution`, {
    resolutionSummary,
    faqStatus,
    idempotencyKey,
  });
  return toHelpDeskTicket(dto);
}
