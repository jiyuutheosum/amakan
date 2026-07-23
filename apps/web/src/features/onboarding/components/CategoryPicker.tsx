import { CATEGORIES, type Category } from '@amakan/shared-types';
import { CATEGORY_LABELS } from '@/shared/lib/category-labels';

interface CategoryPickerProps {
  value: Category | undefined;
  onChange: (category: Category) => void;
}

export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  return (
    <div role="radiogroup" aria-label="Business category" className="grid grid-cols-2 gap-sm">
      {CATEGORIES.map((category) => {
        const selected = category === value;
        return (
          <button
            key={category}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(category)}
            className={`rounded-md border px-sm py-sm text-left text-sm font-semibold transition-colors ${
              selected
                ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-700'
                : 'border-cream-400 bg-cream-50 text-ink-600 hover:border-terracotta-300'
            }`}
          >
            {CATEGORY_LABELS[category]}
          </button>
        );
      })}
    </div>
  );
}
