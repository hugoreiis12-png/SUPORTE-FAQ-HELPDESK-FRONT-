interface QuizQuestionProps<Value extends string> {
  legend: string;
  name: string;
  options: { value: Value; label: string }[];
  selected: Value | null;
  onSelect: (value: Value) => void;
}

const ACTIVE_CLASS = 'border-[#2D6A45] bg-[#EDF3EE] font-medium text-[#11140d]';
const IDLE_CLASS = 'border-[#D6DCC8] bg-[#FDFDF9] text-[#1E2B22] hover:border-[#2D6A45]/60';

export function QuizQuestion<Value extends string>({
  legend,
  name,
  options,
  selected,
  onSelect,
}: QuizQuestionProps<Value>) {
  return (
    <fieldset>
      <legend className="text-xs font-semibold text-[#1E2B22]">{legend}</legend>
      <div className="mt-2 grid grid-cols-1 gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-xs transition-colors ${
              selected === option.value ? ACTIVE_CLASS : IDLE_CLASS
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected === option.value}
              onChange={() => onSelect(option.value)}
              className="h-4 w-4 shrink-0 accent-[#2D6A45]"
            />
            <span className="flex-1">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
