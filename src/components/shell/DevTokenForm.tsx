import { useId, useState, type FormEvent } from 'react';
import { acceptDevToken } from '../../state/sessionBridge';

interface DevTokenFormProps {
  onAccepted: () => void;
}

// Só desenvolvimento: o token digitado não é exibido (campo de senha) e não sai da memória desta aba.
export function DevTokenForm({ onAccepted }: DevTokenFormProps) {
  const inputId = useId();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = acceptDevToken(value);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setValue('');
    onAccepted();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-3 border-t border-[#D6DCC8] pt-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#5E6B60]">Desenvolvimento</p>
      <label htmlFor={inputId} className="block text-sm font-medium text-[#1E2B22]">
        Token de desenvolvimento
      </label>
      <input
        id={inputId}
        type="password"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="w-full rounded-xl border border-[#D6DCC8] bg-white px-3 py-2 font-mono text-xs text-[#1E2B22]"
      />
      {error && (
        <p role="alert" className="text-sm text-[#991B1B]">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!value.trim()}
        className="rounded-xl border border-[#2D6A45] px-4 py-2 text-sm font-semibold text-[#2D6A45] hover:bg-[#EEF4EA] disabled:opacity-50"
      >
        Entrar com token
      </button>
    </form>
  );
}
