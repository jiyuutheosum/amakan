import type { Ref } from 'react';

interface NameConfirmFieldProps {
  id: string;
  label: string;
  /** Shown in the confirmed state, e.g. "Owner: Ana". */
  roleLabel: string;
  value: string | undefined;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLInputElement>;
  /** Name Google supplied at sign-in, if any. */
  suggestedName?: string | null;
  confirmed: boolean;
  onConfirmedChange: (confirmed: boolean) => void;
  errorMessage?: string;
}

/**
 * When Google already gave us a name, ask the user to confirm it rather than
 * silently trusting it — this feeds order-attribution later, so it's worth
 * one extra click. Falls back to a plain text input otherwise.
 */
export function NameConfirmField({
  id,
  label,
  roleLabel,
  value,
  onChange,
  onBlur,
  inputRef,
  suggestedName,
  confirmed,
  onConfirmedChange,
  errorMessage,
}: NameConfirmFieldProps) {
  if (suggestedName && confirmed) {
    return (
      <div className="flex items-center gap-sm text-sm">
        <span className="text-ink-800">
          {roleLabel}: <span className="font-semibold">{value}</span>
        </span>
        <button
          type="button"
          onClick={() => onConfirmedChange(false)}
          className="font-semibold text-terracotta-600 underline decoration-dotted"
        >
          Change
        </button>
      </div>
    );
  }

  if (suggestedName && !confirmed && value === undefined) {
    return (
      <div className="flex flex-col gap-xs">
        <p className="text-sm text-ink-800">
          Is this you? <span className="font-semibold">{suggestedName}</span>
        </p>
        <div className="flex gap-sm">
          <button
            type="button"
            onClick={() => {
              onChange(suggestedName);
              onConfirmedChange(true);
            }}
            className="rounded-md bg-terracotta-500 px-md py-xs text-sm font-semibold text-cream-50 transition-colors hover:bg-terracotta-600"
          >
            Yes, that's me
          </button>
          <button
            type="button"
            onClick={() => onChange('')}
            className="rounded-md border border-cream-400 bg-cream-50 px-md py-xs text-sm font-semibold text-ink-800 transition-colors hover:border-terracotta-300"
          >
            No, use a different name
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={id} className="text-sm font-semibold text-ink-800">
        {label}
      </label>
      <input
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        ref={inputRef}
        className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
      />
      {errorMessage && (
        <p role="alert" className="text-sm text-danger-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
