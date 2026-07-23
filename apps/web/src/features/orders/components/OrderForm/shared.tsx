import type { ReactNode } from 'react';
import type { FieldErrors, UseFormRegister, UseFormWatch } from 'react-hook-form';

/** Shared prop contract for every category-specific fields subform. */
export interface CategoryFieldsProps {
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
  watch: UseFormWatch<any>;
}

export const inputClass =
  'rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100';

export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink-800">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** Shared across category subforms: pickup/delivery + address + free-text instructions. */
export function FulfillmentFields({
  register,
  fieldErrors,
  fulfillmentMethod,
}: {
  register: UseFormRegister<any>;
  fieldErrors?: Record<string, { message?: string }>;
  fulfillmentMethod?: string;
}) {
  return (
    <>
      <Field label="Fulfillment" htmlFor="fulfillmentMethod" error={fieldErrors?.fulfillmentMethod?.message}>
        <select id="fulfillmentMethod" className={inputClass} {...register('categoryFields.fulfillmentMethod')}>
          <option value="">Select…</option>
          <option value="PICKUP">Pickup</option>
          <option value="DELIVERY">Delivery</option>
        </select>
      </Field>

      {fulfillmentMethod === 'DELIVERY' && (
        <Field label="Delivery address" htmlFor="deliveryAddress" error={fieldErrors?.deliveryAddress?.message}>
          <input id="deliveryAddress" className={inputClass} {...register('categoryFields.deliveryAddress')} />
        </Field>
      )}

      <Field label="Special instructions" htmlFor="specialInstructions">
        <textarea
          id="specialInstructions"
          rows={3}
          className={inputClass}
          {...register('categoryFields.specialInstructions')}
        />
      </Field>
    </>
  );
}
