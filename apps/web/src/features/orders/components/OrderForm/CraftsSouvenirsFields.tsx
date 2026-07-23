import { Field, FulfillmentFields, inputClass, type CategoryFieldsProps } from './shared';

export function CraftsSouvenirsFields({ register, errors, watch }: CategoryFieldsProps) {
  const fulfillmentMethod = watch('categoryFields.fulfillmentMethod');
  const fieldErrors = errors.categoryFields as Record<string, { message?: string }> | undefined;

  return (
    <div className="flex flex-col gap-md">
      <Field label="Item type" htmlFor="itemType" error={fieldErrors?.itemType?.message}>
        <input
          id="itemType"
          placeholder="e.g. resin keychain"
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

      <Field label="Personalization" htmlFor="personalization">
        <input
          id="personalization"
          placeholder="Names/text to include"
          className={inputClass}
          {...register('categoryFields.personalization')}
        />
      </Field>

      <Field label="Color scheme" htmlFor="colorScheme">
        <input id="colorScheme" className={inputClass} {...register('categoryFields.colorScheme')} />
      </Field>

      <Field label="Material preference" htmlFor="materialPreference">
        <input id="materialPreference" className={inputClass} {...register('categoryFields.materialPreference')} />
      </Field>

      <Field label="Packaging style" htmlFor="packagingStyle">
        <input id="packagingStyle" className={inputClass} {...register('categoryFields.packagingStyle')} />
      </Field>

      <FulfillmentFields register={register} fieldErrors={fieldErrors} fulfillmentMethod={fulfillmentMethod} />
    </div>
  );
}
