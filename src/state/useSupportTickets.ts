import { messageOf } from '../api/http';
import { uploadTicketImage } from '../api/faqApi';
import {
  addTicketMessage,
  changeTicketStatus,
  listSupportTickets,
  publishResolution,
} from '../api/supportApi';
import { ResolutionStatus } from '../types/faq';
import { HelpDeskTicket, TicketStatus } from '../types/helpdesk';
import { useIdempotencyKey } from './useIdempotencyKey';
import { RemoteStatus, useRemoteData } from './useRemoteData';
import { Notify } from './useToast';

export interface SupportTicketStore {
  tickets: HelpDeskTicket[];
  status: RemoteStatus;
  error: string | null;
  reload: () => Promise<void>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
  addMessage: (ticketId: string, message: string, isInternalNote: boolean) => Promise<void>;
  resolveAndSyncFaq: (
    ticketId: string,
    summary: string,
    faqStatus: ResolutionStatus,
    imageFile?: File
  ) => Promise<boolean>;
}

const NO_TICKETS: HelpDeskTicket[] = [];

// Fila do Help Desk (somente agente). O servidor valida estados e sincroniza o FAQ vinculado.
export function useSupportTickets(enabled: boolean, notify: Notify): SupportTicketStore {
  const remote = useRemoteData(listSupportTickets, enabled);
  const tickets = remote.data ?? NO_TICKETS;
  const idempotency = useIdempotencyKey();

  const find = (ticketId: string) => tickets.find((ticket) => ticket.id === ticketId);

  const updateTicketStatus = async (ticketId: string, status: TicketStatus) => {
    const target = find(ticketId);
    try {
      await changeTicketStatus(ticketId, status, target?.status ?? 'Novo');
      await remote.reload();
      notify(statusMessage(status, target?.linkedFaqCode));
    } catch (failure) {
      notify(`Não foi possível alterar o status: ${messageOf(failure)}`);
    }
  };

  const addMessage = async (ticketId: string, message: string, isInternalNote: boolean) => {
    const target = find(ticketId);
    try {
      await addTicketMessage(ticketId, message, isInternalNote);
    } catch (failure) {
      notify(`Não foi possível enviar: ${messageOf(failure)}`);
      return;
    }
    if (!isInternalNote && target?.status === 'Novo') await startAttendance(ticketId, notify);
    await remote.reload();
    notify(isInternalNote ? 'Nota interna registrada no chamado.' : 'Resposta enviada ao solicitante.');
  };

  // A imagem (opcional) sobe antes; se falhar, nada é publicado e o formulário continua preenchido.
  const resolveAndSyncFaq = async (
    ticketId: string,
    summary: string,
    faqStatus: ResolutionStatus,
    imageFile?: File
  ): Promise<boolean> => {
    const key = idempotency.keyFor({ ticketId, summary, faqStatus });
    try {
      const resolutionAttachmentId = imageFile ? await uploadTicketImage(ticketId, imageFile) : undefined;
      const updated = await publishResolution(ticketId, summary, faqStatus, key, resolutionAttachmentId);
      idempotency.release(key);
      remote.setData((prev) => prev?.map((ticket) => (ticket.id === ticketId ? updated : ticket)) ?? prev);
      notify(`${updated.ticketCode} atualizado e sincronizado com ${updated.linkedFaqCode ?? 'o FAQ'}.`);
      return true;
    } catch (failure) {
      notify(`Não foi possível publicar a resolução: ${messageOf(failure)}`);
      return false;
    }
  };

  return {
    tickets,
    status: remote.status,
    error: remote.error,
    reload: remote.reload,
    updateTicketStatus,
    addMessage,
    resolveAndSyncFaq,
  };
}

// Primeira resposta pública assume o chamado. Se o Worker ainda está triando, a resposta já foi enviada.
async function startAttendance(ticketId: string, notify: Notify): Promise<void> {
  try {
    await changeTicketStatus(ticketId, 'Em Atendimento', 'Novo');
  } catch {
    notify('Resposta enviada. O chamado ainda está em triagem e continua como "Novo".');
  }
}

function statusMessage(status: TicketStatus, faqCode?: string): string {
  return faqCode
    ? `Status alterado para "${status}" e refletido no ${faqCode}.`
    : `Status do chamado alterado para "${status}".`;
}
