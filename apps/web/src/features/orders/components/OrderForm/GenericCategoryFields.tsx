import type { CategoryFieldsProps } from './shared';

/** Placeholder for the 6 categories without a dedicated form yet (Phase 8). Ignores its props. */
export function GenericCategoryFields(_props: CategoryFieldsProps) {
  return (
    <p className="rounded-md border border-cream-300 bg-cream-100 p-md text-sm text-ink-600">
      A detailed order form for this category is coming soon. For now, capture the details in the notes field below.
    </p>
  );
}
