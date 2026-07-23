import type { DownPaymentPolicy } from '@amakan/shared-types';

interface PaymentToggleProps {
  policy: DownPaymentPolicy;
  amount: number | undefined;
  onPolicyChange: (policy: DownPaymentPolicy) => void;
  onAmountChange: (amount: number | undefined) => void;
  amountError?: string;
}

/**
 * Three visually distinct states, per the product principle that "not
 * decided yet", an explicit no-down-payment toggle, and an actual down
 * payment amount must never look ambiguous at a glance.
 */
export function PaymentToggle({ policy, amount, onPolicyChange, onAmountChange, amountError }: PaymentToggleProps) {
  return (
    <div className="flex flex-col gap-xs">
      <span className="text-sm font-semibold text-ink-800">Down payment</span>
      <div role="radiogroup" aria-label="Down payment policy" className="grid grid-cols-3 gap-xs">
        <button
          type="button"
          role="radio"
          aria-checked={policy === 'UNSET'}
          onClick={() => onPolicyChange('UNSET')}
          className={`rounded-md border px-sm py-sm text-sm font-medium transition-colors ${
            policy === 'UNSET'
              ? 'border-ink-400 bg-ink-50 text-ink-600'
              : 'border-cream-400 bg-cream-50 text-ink-400 hover:border-ink-300'
          }`}
        >
          N/A — not decided
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={policy === 'REQUIRED'}
          onClick={() => onPolicyChange('REQUIRED')}
          className={`rounded-md border px-sm py-sm text-sm font-semibold transition-colors ${
            policy === 'REQUIRED'
              ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-700'
              : 'border-cream-400 bg-cream-50 text-ink-600 hover:border-terracotta-300'
          }`}
        >
          Down payment
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={policy === 'NOT_REQUIRED'}
          onClick={() => onPolicyChange('NOT_REQUIRED')}
          className={`rounded-md border px-sm py-sm text-sm font-semibold transition-colors ${
            policy === 'NOT_REQUIRED'
              ? 'border-ink-600 bg-ink-800 text-cream-50'
              : 'border-cream-400 bg-cream-50 text-ink-600 hover:border-ink-400'
          }`}
        >
          No down payment
        </button>
      </div>

      {policy === 'REQUIRED' && (
        <div className="flex flex-col gap-xs">
          <label htmlFor="downPaymentAmount" className="text-sm font-semibold text-ink-800">
            Amount
          </label>
          <input
            id="downPaymentAmount"
            type="number"
            min={0}
            step="0.01"
            value={amount ?? ''}
            onChange={(e) => onAmountChange(e.target.value === '' ? undefined : Number(e.target.value))}
            className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
          />
          {amountError && (
            <p role="alert" className="text-sm text-danger-700">
              {amountError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
