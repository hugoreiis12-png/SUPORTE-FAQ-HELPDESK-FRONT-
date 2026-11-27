import { createFaq, FaqSnapshot, listFaqs, toggleUpvote } from '../api/faqApi';
import { messageOf } from '../api/http';
import { toFaqItem } from '../api/mappers';
import { FaqItem, NewFaqInput } from '../types/faq';
import { useIdempotencyKey } from './useIdempotencyKey';
import { RemoteStatus, useRemoteData } from './useRemoteData';
import { Notify } from './useToast';

const EMPTY: FaqSnapshot = { items: [], upvotedIds: [] };

export interface FaqStore {
  faqs: FaqItem[];
  upvotedIds: string[];
  status: RemoteStatus;
  error: string | null;
  reload: () => Promise<void>;
  createFaq: (input: NewFaqInput) => Promise<FaqItem | null>;
  upvote: (faqId: string) => Promise<void>;
}

// FAQ vem do servidor. Registrar uma dúvida abre o chamado do Help Desk no próprio servidor.
export function useFaqs(enabled: boolean, notify: Notify): FaqStore {
  const remote = useRemoteData(listFaqs, enabled);
  const snapshot = remote.data ?? EMPTY;
  const idempotency = useIdempotencyKey();

  const create = async (input: NewFaqInput): Promise<FaqItem | null> => {
    const { imageFile: _imageFile, ...fields } = input;
    const key = idempotency.keyFor(fields);
    try {
      const { faq, imageError } = await createFaq(input, key);
      idempotency.release(key);
      await remote.reload();
      notify(createdMessage(faq.code, imageError));
      return toFaqItem(faq);
    } catch (failure) {
      notify(`Não foi possível registrar a dúvida: ${messageOf(failure)}`);
      return null;
    }
  };

  const upvote = async (faqId: string): Promise<void> => {
    try {
      const result = await toggleUpvote(faqId);
      remote.setData((prev) => (prev ? applyUpvote(prev, faqId, result.askCount, result.upvoted) : prev));
    } catch (failure) {
      notify(`Não foi possível registrar seu voto: ${messageOf(failure)}`);
    }
  };

  return {
    faqs: snapshot.items,
    upvotedIds: snapshot.upvotedIds,
    status: remote.status,
    error: remote.error,
    reload: remote.reload,
    createFaq: create,
    upvote,
  };
}

function createdMessage(code: string, imageError: string | null): string {
  return imageError
    ? `${code} publicado e enviado para o Help Desk, mas a imagem não foi anexada: ${imageError}`
    : `${code} publicado e enviado para o Help Desk.`;
}

function applyUpvote(snapshot: FaqSnapshot, faqId: string, askCount: number, upvoted: boolean): FaqSnapshot {
  const others = snapshot.upvotedIds.filter((id) => id !== faqId);
  return {
    items: snapshot.items.map((item) => (item.id === faqId ? { ...item, askCount } : item)),
    upvotedIds: upvoted ? [...others, faqId] : others,
  };
}
