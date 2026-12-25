interface ChoiceGroupProps<T extends string | number> {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Grid columns as a static class, for example "grid-cols-3". */
  columnsClassName: string;
  hint?: string;
}

/**
 * A row of buttons that behaves like a radio group: the inputs are real
 * radio buttons, hidden, so keyboard and screen reader support come free.
 */
export default function ChoiceGroup<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  columnsClassName,
  hint,
}: ChoiceGroupProps<T>) {
  const hintId = `${name}-hint`;

  return (
    <fieldset aria-describedby={hint ? hintId : undefined}>
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className={`mt-2 grid gap-2 ${columnsClassName}`}>
        {options.map((option) => (
          <label key={option.value} className="block">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line-strong bg-field px-1.5 py-2 text-center text-sm leading-tight font-medium wrap-anywhere hyphens-auto text-ink-soft transition select-none hover:border-neutral-400 hover:bg-subtle peer-checked:border-outline peer-checked:bg-brand peer-checked:text-neutral-950 peer-checked:hover:border-outline peer-checked:hover:bg-brand-hover peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-outline peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {hint && (
        <p id={hintId} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
