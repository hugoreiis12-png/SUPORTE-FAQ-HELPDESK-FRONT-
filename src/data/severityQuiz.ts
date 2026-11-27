import { TriageQuestions } from '../types/faq';

// Os pesos não ficam no front: o servidor pontua cada resposta e classifica a severidade (ADR-012).
export const TRIAGE_QUESTIONS: TriageQuestions = {
  scope: {
    title: 'Qual é a abrangência do problema?',
    options: [
      { value: 'Alto', label: 'Afeta várias pessoas, setores ou unidades.' },
      { value: 'Medio', label: 'Afeta um grupo específico de pessoas ou uma equipe.' },
      { value: 'Baixo', label: 'Afeta uma única pessoa.' },
    ],
  },
  impact: {
    title: 'Qual é o impacto do problema na operação?',
    options: [
      {
        value: 'Alto',
        label: 'Impede a execução de atividades, bloqueando processos como pedidos, entregas ou faturamento.',
      },
      {
        value: 'Medio',
        label: 'Compromete o andamento das atividades, exigindo alternativas manuais ou retrabalho.',
      },
      {
        value: 'Baixo',
        label: 'Gera dificuldades pontuais, dúvidas ou desconforto, sem comprometer a execução.',
      },
    ],
  },
  frequency: {
    title: 'Com que frequência o problema ocorre?',
    options: [
      { value: 'Alta', label: 'Ocorre continuamente ou sempre que determinada ação é executada.' },
      { value: 'Media', label: 'Ocorre de forma intermitente, em situações ou momentos específicos.' },
      { value: 'Baixa', label: 'Foi identificado apenas uma vez.' },
    ],
  },
  urgency: {
    title: 'Qual é a urgência para solucionar o problema?',
    options: [
      {
        value: 'Alta',
        label: 'Exige intervenção imediata para evitar prejuízos ou paralisação da operação.',
      },
      {
        value: 'Media',
        label: 'Precisa ser solucionado em curto prazo para evitar impactos operacionais.',
      },
      {
        value: 'Baixa',
        label: 'Pode ser tratado de forma programada, sem riscos imediatos para a operação.',
      },
    ],
  },
};

export function labelFor(options: { value: string; label: string }[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}
