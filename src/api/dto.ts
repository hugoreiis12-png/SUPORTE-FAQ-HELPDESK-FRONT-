// Formato das respostas da API (contrato em backend/src/Comprove.HelpDesk.Contracts/Http).

export interface PagedDto<T> {
  items: T[];
  nextCursor: string | null;
}

export interface SeverityBreakdownDto {
  impact: string;
  scope: string;
  frequency: string;
  urgency: string | null;
}

export interface AttachmentLinkDto {
  attachmentId: string;
  contentType: string;
  url: string;
}

export interface FaqDto {
  id: string;
  code: string;
  title: string;
  problemDescription: string;
  problemField: string;
  specificScreen: string;
  bugType: string;
  bugSubType: string;
  resolutionStatus: string;
  resolutionText: string;
  askCount: number;
  upvotedByMe: boolean;
  ticketId: string;
  ticketCode: string;
  createdAt: string;
  updatedAt: string;
  image: AttachmentLinkDto | null;
  resolutionImage: AttachmentLinkDto | null;
}

export interface SupportMessageDto {
  id: string;
  authorName: string;
  authorRole: string;
  message: string;
  timestamp: string;
  isInternalNote: boolean;
}

export interface SupportTicketDto {
  id: string;
  ticketCode: string;
  linkedFaqId: string | null;
  linkedFaqCode: string | null;
  title: string;
  problemDescription: string;
  problemField: string | null;
  specificScreen: string | null;
  bugType: string | null;
  bugSubType: string | null;
  severity: string | null;
  severityScore: number | null;
  severityBreakdown: SeverityBreakdownDto | null;
  status: string;
  requesterName: string;
  requesterEmail: string;
  requesterUnit: string;
  assignedAgent: string | null;
  slaDeadline: string | null;
  createdAt: string;
  updatedAt: string;
  image: AttachmentLinkDto | null;
  resolutionSummary: string | null;
  faqTargetStatus: string | null;
  messages: SupportMessageDto[];
}

export interface UpvoteDto {
  askCount: number;
  upvoted: boolean;
}

export interface AttachmentUploadDto {
  attachmentId: string;
  uploadUrl: string;
  expiresAt: string;
}

export interface SessionTokenDto {
  token: string;
  expiresInSeconds: number;
}

export interface MeDto {
  userId: string;
  tenantId: string;
  name: string | null;
  email: string | null;
  unit: string | null;
  roles: string[];
  isSupportAgent: boolean;
  phone: string | null;
}
