import {
  BugType,
  FaqItem,
  ProblemField,
  ResolutionStatus,
  SeverityDiagnosticBreakdown,
  SeverityLevel,
} from '../types/faq';
import { HelpDeskTicket, TicketMessage, TicketStatus } from '../types/helpdesk';
import { labelFor, TRIAGE_QUESTIONS } from '../data/severityQuiz';
import { AttachmentLinkDto, FaqDto, SeverityBreakdownDto, SupportMessageDto, SupportTicketDto } from './dto';

const DEFAULT_SEVERITY: SeverityLevel = 'Média';
const UNASSIGNED_LABEL = 'Não atribuído';

// O servidor entrega níveis (Alto/Medio/...); a tela mostra o texto do quiz correspondente.
function toBreakdown(dto: SeverityBreakdownDto | null): SeverityDiagnosticBreakdown {
  if (!dto) return { scopeLabel: '', impactLabel: '', frequencyLabel: '', urgencyLabel: '' };
  const { scope, impact, frequency, urgency } = TRIAGE_QUESTIONS;
  return {
    scopeLabel: labelFor(scope.options, dto.scope),
    impactLabel: labelFor(impact.options, dto.impact),
    frequencyLabel: labelFor(frequency.options, dto.frequency),
    // Registros anteriores à pergunta de urgência não têm essa resposta.
    urgencyLabel: dto.urgency ? labelFor(urgency.options, dto.urgency) : '',
  };
}

function imageFields(image: AttachmentLinkDto | null, code: string) {
  return image ? { imageUrl: image.url, imageName: `Anexo ${code}` } : {};
}

function resolutionImageFields(image: AttachmentLinkDto | null, code: string) {
  return image ? { resolutionImageUrl: image.url, resolutionImageName: `Resolução ${code}` } : {};
}

export function toFaqItem(dto: FaqDto): FaqItem {
  return {
    id: dto.id,
    code: dto.code,
    ticketCode: dto.ticketCode,
    title: dto.title,
    problemDescription: dto.problemDescription,
    problemField: dto.problemField as ProblemField,
    specificScreen: dto.specificScreen,
    bugType: dto.bugType as BugType,
    bugSubType: dto.bugSubType,
    resolutionStatus: dto.resolutionStatus as ResolutionStatus,
    resolutionText: dto.resolutionText,
    askCount: dto.askCount,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    ...imageFields(dto.image, dto.ticketCode),
    ...resolutionImageFields(dto.resolutionImage, dto.code),
  };
}

function toMessage(dto: SupportMessageDto): TicketMessage {
  return {
    id: dto.id,
    authorName: dto.authorName,
    authorRole: dto.authorRole as TicketMessage['authorRole'],
    message: dto.message,
    timestamp: dto.timestamp,
    isInternalNote: dto.isInternalNote,
  };
}

export function toHelpDeskTicket(dto: SupportTicketDto): HelpDeskTicket {
  return {
    id: dto.id,
    ticketCode: dto.ticketCode,
    linkedFaqId: dto.linkedFaqId ?? undefined,
    linkedFaqCode: dto.linkedFaqCode ?? undefined,
    title: dto.title,
    problemDescription: dto.problemDescription,
    problemField: (dto.problemField ?? '') as ProblemField,
    specificScreen: dto.specificScreen ?? '',
    bugType: (dto.bugType ?? '') as BugType,
    bugSubType: dto.bugSubType ?? '',
    severity: (dto.severity ?? DEFAULT_SEVERITY) as SeverityLevel,
    severityScore: dto.severityScore,
    severityBreakdown: toBreakdown(dto.severityBreakdown),
    status: dto.status as TicketStatus,
    requesterName: dto.requesterName,
    requesterEmail: dto.requesterEmail,
    requesterUnit: dto.requesterUnit,
    assignedAgent: dto.assignedAgent ?? UNASSIGNED_LABEL,
    slaDeadline: dto.slaDeadline,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    resolutionSummary: dto.resolutionSummary ?? undefined,
    faqTargetStatus: (dto.faqTargetStatus ?? undefined) as ResolutionStatus | undefined,
    syncedToFaq: dto.resolutionSummary !== null,
    messages: dto.messages.map(toMessage),
    ...imageFields(dto.image, dto.ticketCode),
  };
}
