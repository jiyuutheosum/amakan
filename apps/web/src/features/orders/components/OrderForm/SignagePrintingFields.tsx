import { Field, FulfillmentFields, inputClass, type CategoryFieldsProps } from './shared';

export function SignagePrintingFields({ register, errors, watch }: CategoryFieldsProps) {
  const fulfillmentMethod = watch('categoryFields.fulfillmentMethod');
  const fieldErrors = errors.categoryFields as Record<string, { message?: string }> | undefined;

  return (
    <div className="flex flex-col gap-md">
      <Field label="Item type" htmlFor="itemType" error={fieldErrors?.itemType?.message}>
        <input
          id="itemType"
          placeholder="e.g. tarpaulin banner, acrylic signage"
          className={inputClass}
          {...register('categoryFields.itemType')}
        />
      </Field>

      <Field label="Quantity" htmlFor="quantity" error={fieldErrors?.quantity?.message}>
        <input
          id="quantity"
          type="number"
          min={1}
          className={inputClass}
          {...register('categoryFields.quantity', { valueAsNumber: true })}
        />
      </Field>

      <Field label="Dimensions" htmlFor="dimensions">
        <input id="dimensions" placeholder='e.g. 3ft x 6ft' className={inputClass} {...register('categoryFields.dimensions')} />
      </Field>

      <div className="flex items-center gap-sm">
        <input
          id="designProvided"
          type="checkbox"
          className="h-4 w-4 rounded border-cream-400"
          {...register('categoryFields.designProvided')}
        />
        <label htmlFor="designProvided" className="text-sm font-semibold text-ink-800">
          Customer is providing their own design/artwork
        </label>
      </div>

      <FulfillmentFields register={register} fieldErrors={fieldErrors} fulfillmentMethod={fulfillmentMethod} />
    </div>
  );
}
