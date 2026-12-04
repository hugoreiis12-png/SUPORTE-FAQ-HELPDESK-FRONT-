export type ResolutionStatus =
  | 'Resolvido'
  | 'Em Análise'
  | 'Solução de Contorno'
  | 'Pendente';

export type SeverityLevel = 'Crítica' | 'Alta' | 'Média' | 'Baixa';

export type BugType =
  | 'Falha de Sincronização'
  | 'Erro de Interface (UI)'
  | 'Erro de Dados / Cálculo'
  | 'Lentidão / Performance'
  | 'Erro de Permissão / Acesso'
  | 'Falha em Planilha / NF-e'
  | 'Dúvida Operacional'
  | 'Erro ao Salvar / Gravar Dados'
  | 'Falha de Notificação / WhatsApp'
  | 'Erro de Login / Autenticação'
  | 'Falha de Impressão / Exportação'
  | 'Dado Ausente ou Duplicado'
  | 'Outro (descrever no detalhe)';

export type ProblemField =
  | 'Pedidos do Campo'
  | 'Logística & Rotas'
  | 'Agendas & Entregas'
  | 'Canhotos & NF-e'
  | 'Rastreamento / SAC'
  | 'App Mobile Offline'
  | 'Cadastro & Permissões'
  | 'Importação Excel / Planilhas'
  | 'Faturamento & Financeiro'
  | 'Estoque & Produtos'
  | 'Notificações & WhatsApp'
  | 'Relatórios & Painéis'
  | 'Outro / Não sei classificar';

// Níveis enviados ao servidor; os pesos e a severidade são calculados lá (ADR-012).
export type ScopeLevel = 'Alto' | 'Medio' | 'Baixo';
export type ImpactLevel = 'Alto' | 'Medio' | 'Baixo';
export type FrequencyLevel = 'Alta' | 'Media' | 'Baixa';
export type UrgencyLevel = 'Alta' | 'Media' | 'Baixa';

export interface SeverityAnswers {
  scope: ScopeLevel;
  impact: ImpactLevel;
  frequency: FrequencyLevel;
  urgency: UrgencyLevel;
}

export interface QuizOption<Level extends string> {
  value: Level;
  label: string;
}

export type TriageQuestions = {
  [Field in keyof SeverityAnswers]: { title: string; options: QuizOption<SeverityAnswers[Field]>[] };
};

// Dados do formulário "Não encontrou sua resposta?". Código, status e severidade nascem no servidor.
export interface NewFaqInput {
  title: string;
  problemDescription: string;
  problemField: ProblemField;
  specificScreen: string;
  bugType: BugType;
  bugSubType: string;
  scope: ScopeLevel;
  impact: ImpactLevel;
  frequency: FrequencyLevel;
  urgency: UrgencyLevel;
  imageFile?: File;
}

export interface SeverityDiagnosticBreakdown {
  impactLabel: string;
  scopeLabel: string;
  frequencyLabel: string;
  urgencyLabel: string;
}

export interface FaqItem {
  id: string;
  code: string;
  ticketCode: string;
  title: string;
  problemDescription: string;
  problemField: ProblemField;
  specificScreen: string;
  bugType: BugType;
  bugSubType: string;
  resolutionStatus: ResolutionStatus;
  resolutionText: string;
  askCount: number;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
  imageName?: string;
  // Imagem anexada pelo Help Desk junto da resolução oficial.
  resolutionImageUrl?: string;
  resolutionImageName?: string;
}

export const PROBLEM_FIELDS: ProblemField[] = [
  'Pedidos do Campo',
  'Logística & Rotas',
  'Agendas & Entregas',
  'Canhotos & NF-e',
  'Rastreamento / SAC',
  'App Mobile Offline',
  'Cadastro & Permissões',
  'Importação Excel / Planilhas',
  'Faturamento & Financeiro',
  'Estoque & Produtos',
  'Notificações & WhatsApp',
  'Relatórios & Painéis',
  'Outro / Não sei classificar',
];

export const BUG_TYPES: BugType[] = [
  'Falha de Sincronização',
  'Erro de Interface (UI)',
  'Erro de Dados / Cálculo',
  'Lentidão / Performance',
  'Erro de Permissão / Acesso',
  'Falha em Planilha / NF-e',
  'Dúvida Operacional',
  'Erro ao Salvar / Gravar Dados',
  'Falha de Notificação / WhatsApp',
  'Erro de Login / Autenticação',
  'Falha de Impressão / Exportação',
  'Dado Ausente ou Duplicado',
  'Outro (descrever no detalhe)',
];

export const RESOLUTION_STATUSES: ResolutionStatus[] = [
  'Resolvido',
  'Solução de Contorno',
  'Em Análise',
  'Pendente',
];

export const SEVERITY_LEVELS: SeverityLevel[] = [
  'Crítica',
  'Alta',
  'Média',
  'Baixa',
];
