import { Field, FulfillmentFields, inputClass, type CategoryFieldsProps } from './shared';

function toStringArray(value: string): string[] {
  return value
    ? value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
}

export function FoodBakedGoodsFields({ register, errors, watch }: CategoryFieldsProps) {
  const fulfillmentMethod = watch('categoryFields.fulfillmentMethod');
  const fieldErrors = errors.categoryFields as Record<string, { message?: string }> | undefined;

  return (
    <div className="flex flex-col gap-md">
      <Field label="Flavor" htmlFor="flavor" error={fieldErrors?.flavor?.message}>
        <input id="flavor" placeholder="e.g. Red velvet" className={inputClass} {...register('categoryFields.flavor')} />
      </Field>

      <Field label="Size" htmlFor="size" error={fieldErrors?.size?.message}>
        <input
          id="size"
          placeholder='e.g. "8-inch round" or "serves 20 pax"'
          className={inputClass}
          {...register('categoryFields.size')}
        />
      </Field>

      <Field label="Servings" htmlFor="servings">
        <input
          id="servings"
          type="number"
          min={1}
          className={inputClass}
          {...register('categoryFields.servings', { valueAsNumber: true })}
        />
      </Field>

      <Field label="Design" htmlFor="design">
        <textarea id="design" rows={3} className={inputClass} {...register('categoryFields.design')} />
      </Field>

      <Field label="Color theme" htmlFor="colorTheme">
        <input id="colorTheme" className={inputClass} {...register('categoryFields.colorTheme')} />
      </Field>

      <Field label="Allergens" htmlFor="allergens">
        <input
          id="allergens"
          placeholder="Comma-separated, e.g. nuts, dairy"
          className={inputClass}
          {...register('categoryFields.allergens', { setValueAs: toStringArray })}
        />
      </Field>

      <Field label="Add-ons" htmlFor="addOns">
        <input
          id="addOns"
          placeholder="Comma-separated, e.g. candles, topper"
          className={inputClass}
          {...register('categoryFields.addOns', { setValueAs: toStringArray })}
        />
      </Field>

      <FulfillmentFields register={register} fieldErrors={fieldErrors} fulfillmentMethod={fulfillmentMethod} />
    </div>
  );
}
