import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { phoneFormSchema, type PhoneFormValues } from '../types';

interface PhoneFormProps {
  onSubmit: (phone: string) => void;
  isSubmitting: boolean;
  errorMessage?: string;
}

export function PhoneForm({ onSubmit, isSubmitting, errorMessage }: PhoneFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneFormValues>({ resolver: zodResolver(phoneFormSchema) });

  return (
    <form
      className="flex flex-col gap-md"
      onSubmit={handleSubmit((values) => onSubmit(values.phone))}
      noValidate
    >
      <div className="flex flex-col gap-xs">
        <label htmlFor="phone" className="text-sm font-semibold text-ink-800">
          Mobile number
        </label>
        <input
          id="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="09XX XXX XXXX"
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 placeholder:text-ink-400 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
          {...register('phone')}
        />
        {errors.phone && (
          <p role="alert" className="text-sm text-danger-700">
            {errors.phone.message}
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
        {isSubmitting ? 'Sending code…' : 'Send code'}
      </button>
    </form>
  );
}
