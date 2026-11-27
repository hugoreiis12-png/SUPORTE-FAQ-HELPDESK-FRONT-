import {
  BugType,
  ProblemField,
  ResolutionStatus,
  SeverityDiagnosticBreakdown,
  SeverityLevel,
} from './faq';

export type TicketStatus =
  | 'Novo'
  | 'Em Atendimento'
  | 'Aguardando Solicitante'
  | 'Resolvido';

export const TICKET_STATUSES: TicketStatus[] = [
  'Novo',
  'Em Atendimento',
  'Aguardando Solicitante',
  'Resolvido',
];

export interface TicketMessage {
  id: string;
  authorName: string;
  authorRole: 'solicitante' | 'suporte' | 'sistema';
  message: string;
  timestamp: string;
  isInternalNote?: boolean;
}

export interface HelpDeskTicket {
  id: string;
  ticketCode: string;
  linkedFaqId?: string;
  linkedFaqCode?: string;
  title: string;
  problemDescription: string;
  problemField: ProblemField;
  specificScreen: string;
  bugType: BugType;
  bugSubType: string;
  severity: SeverityLevel;
  severityScore: number | null;
  severityBreakdown: SeverityDiagnosticBreakdown;
  status: TicketStatus;
  requesterName: string;
  requesterEmail: string;
  requesterUnit: string;
  assignedAgent: string;
  // Só existe depois da classificação feita pelo Worker.
  slaDeadline: string | null;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
  imageName?: string;
  resolutionSummary?: string;
  faqTargetStatus?: ResolutionStatus;
  syncedToFaq: boolean;
  messages: TicketMessage[];
}
