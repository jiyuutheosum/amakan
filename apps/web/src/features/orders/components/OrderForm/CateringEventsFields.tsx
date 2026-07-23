import { Field, FulfillmentFields, inputClass, type CategoryFieldsProps } from './shared';

export function CateringEventsFields({ register, errors, watch }: CategoryFieldsProps) {
  const fulfillmentMethod = watch('categoryFields.fulfillmentMethod');
  const fieldErrors = errors.categoryFields as Record<string, { message?: string }> | undefined;

  return (
    <div className="flex flex-col gap-md">
      <Field label="Event type" htmlFor="eventType" error={fieldErrors?.eventType?.message}>
        <input
          id="eventType"
          placeholder="e.g. birthday, wedding reception"
          className={inputClass}
          {...register('categoryFields.eventType')}
        />
      </Field>

      <Field label="Guest count" htmlFor="guestCount">
        <input
          id="guestCount"
          type="number"
          min={1}
          className={inputClass}
          {...register('categoryFields.guestCount', { valueAsNumber: true })}
        />
      </Field>

      <Field label="Menu notes" htmlFor="menuNotes">
        <textarea
          id="menuNotes"
          rows={3}
          placeholder="Dishes or package chosen"
          className={inputClass}
          {...register('categoryFields.menuNotes')}
        />
      </Field>

      <FulfillmentFields register={register} fieldErrors={fieldErrors} fulfillmentMethod={fulfillmentMethod} />
    </div>
  );
}
