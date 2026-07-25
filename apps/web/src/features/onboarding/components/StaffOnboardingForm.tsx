import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { staffOnboardingSchema, type StaffOnboardingValues } from '../types';
import { NameConfirmField } from './NameConfirmField';

interface StaffOnboardingFormProps {
  onSubmit: (values: StaffOnboardingValues) => void;
  isSubmitting: boolean;
  errorMessage?: string;
  /** Name Google supplied at sign-in, if any — offered as a confirmable suggestion. */
  suggestedName?: string | null;
}

export function StaffOnboardingForm({
  onSubmit,
  isSubmitting,
  errorMessage,
  suggestedName,
}: StaffOnboardingFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffOnboardingValues>({ resolver: zodResolver(staffOnboardingSchema) });
  const [nameConfirmed, setNameConfirmed] = useState(false);

  return (
    <form className="flex flex-col gap-md" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Controller
        name="staffName"
        control={control}
        render={({ field }) => (
          <NameConfirmField
            id="staffName"
            label="Your name"
            roleLabel="You"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            inputRef={field.ref}
            suggestedName={suggestedName}
            confirmed={nameConfirmed}
            onConfirmedChange={setNameConfirmed}
            errorMessage={errors.staffName?.message}
          />
        )}
      />

      <div className="flex flex-col gap-xs">
        <label htmlFor="inviteCode" className="text-sm font-semibold text-ink-800">
          Invite code
        </label>
        <input
          id="inviteCode"
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base uppercase tracking-widest text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
          {...register('inviteCode')}
        />
        {errors.inviteCode && (
          <p role="alert" className="text-sm text-danger-700">
            {errors.inviteCode.message}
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
        {isSubmitting ? 'Joining…' : 'Join workspace'}
      </button>
    </form>
  );
}
