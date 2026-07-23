import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ownerOnboardingSchema, type OwnerOnboardingValues } from '../types';
import { CategoryPicker } from './CategoryPicker';

interface OwnerOnboardingFormProps {
  onSubmit: (values: OwnerOnboardingValues) => void;
  isSubmitting: boolean;
  errorMessage?: string;
}

export function OwnerOnboardingForm({ onSubmit, isSubmitting, errorMessage }: OwnerOnboardingFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OwnerOnboardingValues>({ resolver: zodResolver(ownerOnboardingSchema) });

  return (
    <form className="flex flex-col gap-md" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex flex-col gap-xs">
        <label htmlFor="ownerName" className="text-sm font-semibold text-ink-800">
          Your name
        </label>
        <input
          id="ownerName"
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100"
          {...register('ownerName')}
        />
        {errors.ownerName && (
          <p role="alert" className="text-sm text-danger-700">
            {errors.ownerName.message}
          </p>
        )}
      </div>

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
