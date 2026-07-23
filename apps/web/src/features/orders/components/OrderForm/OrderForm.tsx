import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Category } from '@amakan/shared-types';
import { getOrderFormSchema, type OrderFormValues } from '../../types';
import { PaymentToggle } from '../PaymentToggle/PaymentToggle';
import { CraftsSouvenirsFields } from './CraftsSouvenirsFields';
import { FoodBakedGoodsFields } from './FoodBakedGoodsFields';
import { TailoringApparelFields } from './TailoringApparelFields';
import { FurnitureWoodworkingFields } from './FurnitureWoodworkingFields';
import { SignagePrintingFields } from './SignagePrintingFields';
import { RepairContractingFields } from './RepairContractingFields';
import { CateringEventsFields } from './CateringEventsFields';
import { JewelryAccessoriesFields } from './JewelryAccessoriesFields';
import { GenericCategoryFields } from './GenericCategoryFields';
import { Field, inputClass, type CategoryFieldsProps } from './shared';
import { useSessionStore } from '@/features/auth/store';

interface OrderFormProps {
  category: Category;
  defaultValues?: Partial<OrderFormValues>;
  onSubmit: (values: OrderFormValues) => void;
  isSubmitting: boolean;
  submitLabel?: string;
  errorMessage?: string;
}

const CATEGORY_FORMS: Partial<Record<Category, (props: CategoryFieldsProps) => JSX.Element>> = {
  CRAFTS_SOUVENIRS: CraftsSouvenirsFields,
  FOOD_BAKED_GOODS: FoodBakedGoodsFields,
  TAILORING_APPAREL: TailoringApparelFields,
  FURNITURE_WOODWORKING: FurnitureWoodworkingFields,
  SIGNAGE_PRINTING: SignagePrintingFields,
  REPAIR_CONTRACTING: RepairContractingFields,
  CATERING_EVENTS: CateringEventsFields,
  JEWELRY_ACCESSORIES: JewelryAccessoriesFields,
};

export function OrderForm({
  category,
  defaultValues,
  onSubmit,
  isSubmitting,
  submitLabel = 'Save order',
  errorMessage,
}: OrderFormProps) {
  const schema = getOrderFormSchema(category);
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { downPaymentPolicy: 'UNSET', ...defaultValues },
  });

  const downPaymentPolicy = watch('downPaymentPolicy') ?? 'UNSET';
  const downPaymentAmount = watch('downPaymentAmount');
  const CategoryFieldsForm = CATEGORY_FORMS[category] ?? GenericCategoryFields;
  const capacityModel = useSessionStore((s) => s.workspace?.capacityModel);

  return (
    <form className="flex flex-col gap-lg" onSubmit={handleSubmit(onSubmit)} noValidate>
      <section className="flex flex-col gap-md">
        <h2 className="text-lg font-semibold text-ink-800">Customer & order</h2>

        <Field label="Customer name" htmlFor="customerName" error={errors.customerName?.message}>
          <input id="customerName" className={inputClass} {...register('customerName')} />
        </Field>

        <Field label="Customer phone" htmlFor="customerPhone" error={errors.customerPhone?.message}>
          <input id="customerPhone" type="tel" className={inputClass} {...register('customerPhone')} />
        </Field>

        <Field label="Total price (₱)" htmlFor="totalPrice" error={errors.totalPrice?.message}>
          <input id="totalPrice" type="number" min={0} step="0.01" className={inputClass} {...register('totalPrice')} />
        </Field>

        <Field label="Due date" htmlFor="dueDate">
          <input id="dueDate" type="date" className={inputClass} {...register('dueDate')} />
        </Field>

        <Field label="Notes" htmlFor="notes">
          <textarea id="notes" rows={3} className={inputClass} {...register('notes')} />
        </Field>

        {capacityModel === 'DURATION' && (
          <Field label="Estimated hours" htmlFor="estimatedHours" error={errors.estimatedHours?.message}>
            <input
              id="estimatedHours"
              type="number"
              min={0}
              step="0.5"
              className={inputClass}
              {...register('estimatedHours')}
            />
          </Field>
        )}
      </section>

      <section className="flex flex-col gap-md">
        <h2 className="text-lg font-semibold text-ink-800">Details</h2>
        <CategoryFieldsForm register={register} errors={errors} watch={watch} />
      </section>

      <PaymentToggle
        policy={downPaymentPolicy}
        amount={downPaymentAmount}
        onPolicyChange={(policy) => setValue('downPaymentPolicy', policy, { shouldValidate: true })}
        onAmountChange={(amount) => setValue('downPaymentAmount', amount, { shouldValidate: true })}
        amountError={errors.downPaymentAmount?.message}
      />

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
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
