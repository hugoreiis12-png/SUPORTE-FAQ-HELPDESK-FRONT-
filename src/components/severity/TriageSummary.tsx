import { SeverityDiagnosticBreakdown } from '../../types/faq';

// Resumo das respostas do solicitante, exibido apenas no Help Desk.
export function TriageSummary({ breakdown }: { breakdown: SeverityDiagnosticBreakdown }) {
  const answers = [
    { title: 'Abrangência', label: breakdown.scopeLabel },
    { title: 'Impacto', label: breakdown.impactLabel },
    { title: 'Frequência', label: breakdown.frequencyLabel },
    { title: 'Urgência', label: breakdown.urgencyLabel },
  ].filter((answer) => answer.label);

  return (
    <ul className="mt-1 space-y-0.5">
      {answers.map((answer) => (
        <li key={answer.title}>
          <span className="font-medium text-[#1E2B22]">{answer.title}:</span> {answer.label}
        </li>
      ))}
    </ul>
  );
}
