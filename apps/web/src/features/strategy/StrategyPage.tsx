import { useStrategyModules } from './hooks/useStrategy';
import type { StrategyModule } from '@amakan/shared-types';

function ModuleCard({ module }: { module: StrategyModule }) {
  return (
    <div className="rounded-md border border-cream-300 bg-cream-50 p-md">
      <h3 className="font-semibold text-ink-900">{module.title}</h3>
      <p className="mt-xs text-sm text-ink-600">{module.body}</p>
    </div>
  );
}

export function StrategyPage() {
  const { data: modules, isLoading } = useStrategyModules();

  if (isLoading || !modules) {
    return <p className="p-lg text-ink-600">Loading…</p>;
  }

  const forYourBusiness = modules.filter((m) => m.category !== null);
  const general = modules.filter((m) => m.category === null);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">Strategy</h1>
        <p className="mt-xs text-sm text-ink-600">Short, practical advice — not a course, just what to watch for.</p>
      </div>

      {forYourBusiness.length > 0 && (
        <section className="flex flex-col gap-sm">
          <h2 className="text-lg font-semibold text-ink-800">For your business</h2>
          <div className="flex flex-col gap-sm">
            {forYourBusiness.map((module) => (
              <ModuleCard key={module.id} module={module} />
            ))}
          </div>
        </section>
      )}

      {general.length > 0 && (
        <section className="flex flex-col gap-sm">
          <h2 className="text-lg font-semibold text-ink-800">General</h2>
          <div className="flex flex-col gap-sm">
            {general.map((module) => (
              <ModuleCard key={module.id} module={module} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
