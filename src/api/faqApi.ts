import { FaqItem, NewFaqInput } from '../types/faq';
import { AttachmentUploadDto, FaqDto, PagedDto, UpvoteDto } from './dto';
import { isPreview } from './hostConfig';
import { messageOf, postJson, request, uploadSigned } from './http';
import { toFaqItem } from './mappers';
import { fetchAllPages } from './paging';

export interface FaqSnapshot {
  items: FaqItem[];
  upvotedIds: string[];
}

export interface CreatedFaq {
  faq: FaqDto;
  imageError: string | null;
}

const FAQ_PAGE_SIZE = 100;
const UPLOAD_ATTEMPTS = 3;
const UPLOAD_RETRY_MS = 1_000;

export async function listFaqs(): Promise<FaqSnapshot> {
  if (isPreview()) return { items: [], upvotedIds: [] };
  const dtos = await fetchAllPages<FaqDto>((cursor) =>
    request<PagedDto<FaqDto>>(`/api/v1/faqs?pageSize=${FAQ_PAGE_SIZE}${cursor}`)
  );
  return {
    items: dtos.map(toFaqItem),
    upvotedIds: dtos.filter((dto) => dto.upvotedByMe).map((dto) => dto.id),
  };
}

export function getFaq(faqId: string): Promise<FaqDto> {
  return request<FaqDto>(`/api/v1/faqs/${encodeURIComponent(faqId)}`);
}

// Registrar a dúvida abre o chamado vinculado. Falha na imagem não desfaz nem esconde o registro já feito.
export async function createFaq(input: NewFaqInput, idempotencyKey: string): Promise<CreatedFaq> {
  const { imageFile, ...fields } = input;
  const created = await postJson<FaqDto>('/api/v1/faqs', { ...fields, idempotencyKey });
  if (!imageFile) return { faq: created, imageError: null };
  try {
    await uploadTicketImage(created.ticketId, imageFile);
  } catch (failure) {
    return { faq: created, imageError: messageOf(failure) };
  }
  return { faq: await getFaq(created.id).catch(() => created), imageError: null };
}

export function toggleUpvote(faqId: string): Promise<UpvoteDto> {
  return postJson<UpvoteDto>(`/api/v1/faqs/${encodeURIComponent(faqId)}/upvote`);
}

// Serve ao solicitante (imagem do problema) e ao agente (imagem da resolução). Devolve o id do anexo.
export async function uploadTicketImage(ticketId: string, file: File): Promise<string> {
  const upload = await postJson<AttachmentUploadDto>(`/api/v1/tickets/${encodeURIComponent(ticketId)}/attachments`, {
    fileName: file.name,
    contentType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
  });
  await uploadWithRetry(upload.uploadUrl, file);
  return upload.attachmentId;
}

// O link assinado vale alguns minutos: repetir nele não cria outro anexo.
async function uploadWithRetry(uploadUrl: string, file: File): Promise<void> {
  for (let attempt = 1; attempt < UPLOAD_ATTEMPTS; attempt += 1) {
    try {
      await uploadSigned(uploadUrl, file);
      return;
    } catch {
      await new Promise((resolve) => window.setTimeout(resolve, UPLOAD_RETRY_MS * attempt));
    }
  }
  await uploadSigned(uploadUrl, file);
}
