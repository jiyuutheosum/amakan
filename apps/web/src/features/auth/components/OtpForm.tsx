import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpFormSchema, type OtpFormValues } from '../types';

interface OtpFormProps {
  phone: string;
  onSubmit: (code: string) => void;
  onResend: () => void;
  resendDisabled: boolean;
  isSubmitting: boolean;
  errorMessage?: string;
}

export function OtpForm({ phone, onSubmit, onResend, resendDisabled, isSubmitting, errorMessage }: OtpFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormValues>({ resolver: zodResolver(otpFormSchema) });

  return (
    <form
      className="flex flex-col gap-md"
      onSubmit={handleSubmit((values) => onSubmit(values.code))}
      noValidate
    >
      <p className="text-sm text-ink-600">
        Enter the 6-digit code sent to <span className="font-semibold text-ink-800">{phone}</span>
      </p>

      <div className="flex flex-col gap-xs">
        <label htmlFor="code" className="text-sm font-semibold text-ink-800">
          Verification code
        </label>
        <input
          id="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-lg tracking-[0.3em] text-ink-900 placeholder:text-ink-400 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
          {...register('code')}
        />
        {errors.code && (
          <p role="alert" className="text-sm text-danger-700">
            {errors.code.message}
          </p>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm text-danger-700">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-terracotta-500 px-md py-sm font-semibold text-cream-50 transition-colors hover:bg-terracotta-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Verifying…' : 'Verify'}
      </button>

      <button
        type="button"
        onClick={onResend}
        disabled={resendDisabled}
        className="text-sm font-semibold text-terracotta-600 underline decoration-dotted disabled:cursor-not-allowed disabled:text-ink-400 disabled:no-underline"
      >
        Resend code
      </button>
    </form>
  );
}
