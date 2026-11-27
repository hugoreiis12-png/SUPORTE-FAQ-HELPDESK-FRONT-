import { TRIAGE_QUESTIONS } from '../../data/severityQuiz';
import { SeverityQuizControl } from '../../state/useSeverityQuiz';
import { SeverityAnswers } from '../../types/faq';
import { QuizQuestion } from './QuizQuestion';

const QUESTION_ORDER: (keyof SeverityAnswers)[] = ['scope', 'impact', 'frequency', 'urgency'];

export function SeverityQuiz({ quiz }: { quiz: SeverityQuizControl }) {
  return (
    <div className="space-y-5 rounded-xl border border-[#D6DCC8] bg-[#F6F6EE]/80 p-5">
      {QUESTION_ORDER.map((field, index) => (
        <QuizQuestion<SeverityAnswers[typeof field]>
          key={field}
          legend={`${index + 1}. ${TRIAGE_QUESTIONS[field].title}`}
          name={`triage-${field}`}
          options={TRIAGE_QUESTIONS[field].options}
          selected={quiz.selected[field] ?? null}
          onSelect={(value) => quiz.choose(field, value)}
        />
      ))}
    </div>
  );
}
