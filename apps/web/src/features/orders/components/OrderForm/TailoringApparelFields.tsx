import { Field, FulfillmentFields, inputClass, type CategoryFieldsProps } from './shared';

export function TailoringApparelFields({ register, errors, watch }: CategoryFieldsProps) {
  const fulfillmentMethod = watch('categoryFields.fulfillmentMethod');
  const fieldErrors = errors.categoryFields as Record<string, { message?: string }> | undefined;

  return (
    <div className="flex flex-col gap-md">
      <Field label="Garment type" htmlFor="garmentType" error={fieldErrors?.garmentType?.message}>
        <input
          id="garmentType"
          placeholder="e.g. barong tagalog, school uniform"
          className={inputClass}
          {...register('categoryFields.garmentType')}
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

      <Field label="Measurements" htmlFor="measurements">
        <textarea
          id="measurements"
          rows={3}
          placeholder="Key measurements or reference to a measurement sheet"
          className={inputClass}
          {...register('categoryFields.measurements')}
        />
      </Field>

      <Field label="Fabric preference" htmlFor="fabricPreference">
        <input id="fabricPreference" className={inputClass} {...register('categoryFields.fabricPreference')} />
      </Field>

      <FulfillmentFields register={register} fieldErrors={fieldErrors} fulfillmentMethod={fulfillmentMethod} />
    </div>
  );
}
