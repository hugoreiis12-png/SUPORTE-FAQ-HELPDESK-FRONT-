import { useState } from 'react';
import { SeverityAnswers } from '../types/faq';

function toAnswers({ scope, impact, frequency, urgency }: Partial<SeverityAnswers>): SeverityAnswers | null {
  if (!scope || !impact || !frequency || !urgency) return null;
  return { scope, impact, frequency, urgency };
}

export function useSeverityQuiz() {
  const [selected, setSelected] = useState<Partial<SeverityAnswers>>({});

  return {
    selected,
    answers: toAnswers(selected),
    choose: <Field extends keyof SeverityAnswers>(field: Field, value: SeverityAnswers[Field]) =>
      setSelected((current) => ({ ...current, [field]: value })),
    reset: () => setSelected({}),
  };
}

export type SeverityQuizControl = ReturnType<typeof useSeverityQuiz>;
