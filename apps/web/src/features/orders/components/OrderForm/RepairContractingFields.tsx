import { Field, FulfillmentFields, inputClass, type CategoryFieldsProps } from './shared';

export function RepairContractingFields({ register, errors, watch }: CategoryFieldsProps) {
  const fulfillmentMethod = watch('categoryFields.fulfillmentMethod');
  const fieldErrors = errors.categoryFields as Record<string, { message?: string }> | undefined;

  return (
    <div className="flex flex-col gap-md">
      <Field label="Service type" htmlFor="serviceType" error={fieldErrors?.serviceType?.message}>
        <input
          id="serviceType"
          placeholder="e.g. aircon cleaning, electrical repair"
          className={inputClass}
          {...register('categoryFields.serviceType')}
        />
      </Field>

      <Field label="Item or location" htmlFor="itemOrLocation">
        <input
          id="itemOrLocation"
          placeholder="What's being repaired, or the job site"
          className={inputClass}
          {...register('categoryFields.itemOrLocation')}
        />
      </Field>

      <Field label="Issue description" htmlFor="issueDescription">
        <textarea id="issueDescription" rows={3} className={inputClass} {...register('categoryFields.issueDescription')} />
      </Field>

      <FulfillmentFields register={register} fieldErrors={fieldErrors} fulfillmentMethod={fulfillmentMethod} />
    </div>
  );
}
