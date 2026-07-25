import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ownerOnboardingSchema, type OwnerOnboardingValues } from '../types';
import { CategoryPicker } from './CategoryPicker';
import { NameConfirmField } from './NameConfirmField';

interface OwnerOnboardingFormProps {
  onSubmit: (values: OwnerOnboardingValues) => void;
  isSubmitting: boolean;
  errorMessage?: string;
  /** Name Google supplied at sign-in, if any — offered as a confirmable suggestion. */
  suggestedName?: string | null;
}

export function OwnerOnboardingForm({
  onSubmit,
  isSubmitting,
  errorMessage,
  suggestedName,
}: OwnerOnboardingFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OwnerOnboardingValues>({ resolver: zodResolver(ownerOnboardingSchema) });
  const [nameConfirmed, setNameConfirmed] = useState(false);

  return (
    <form className="flex flex-col gap-md" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Controller
        name="ownerName"
        control={control}
        render={({ field }) => (
          <NameConfirmField
            id="ownerName"
            label="Your name"
            roleLabel="Owner"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            inputRef={field.ref}
            suggestedName={suggestedName}
            confirmed={nameConfirmed}
            onConfirmedChange={setNameConfirmed}
            errorMessage={errors.ownerName?.message}
          />
        )}
      />

      <div className="flex flex-col gap-xs">
        <label htmlFor="name" className="text-sm font-semibold text-ink-800">
          Business name
        </label>
        <input
          id="name"
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
          {...register('name')}
        />
        {errors.name && (
          <p role="alert" className="text-sm text-danger-700">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-xs">
        <span className="text-sm font-semibold text-ink-800">What do you make?</span>
        <Controller
          name="primaryCategory"
          control={control}
          render={({ field }) => <CategoryPicker value={field.value} onChange={field.onChange} />}
        />
        {errors.primaryCategory && (
          <p role="alert" className="text-sm text-danger-700">
            {errors.primaryCategory.message}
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
        {isSubmitting ? 'Setting up…' : 'Create workspace'}
      </button>
    </form>
  );
}
