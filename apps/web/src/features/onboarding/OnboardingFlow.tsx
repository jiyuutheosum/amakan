import { useState } from 'react';
import { OwnerOnboardingForm } from './components/OwnerOnboardingForm';
import { StaffOnboardingForm } from './components/StaffOnboardingForm';
import { useCreateWorkspace, useJoinWorkspace } from './hooks/useOnboarding';
import { useSessionStore } from '@/features/auth/store';
import { ApiError } from '@/shared/lib/api-client';

type OnboardingPath = 'owner' | 'staff' | null;

function errorMessageFor(error: unknown): string | undefined {
  return error instanceof ApiError ? error.message : undefined;
}

export function OnboardingFlow() {
  const [path, setPath] = useState<OnboardingPath>(null);
  const createWorkspaceMutation = useCreateWorkspace();
  const joinWorkspaceMutation = useJoinWorkspace();
  const suggestedName = useSessionStore((s) => s.user?.name);

  if (path === null) {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-col gap-lg p-lg">
        <div>
          <h1 className="text-2xl font-semibold">Set up your workspace</h1>
          <p className="mt-xs text-ink-600">Are you the owner, or joining an existing shop?</p>
        </div>
        <div className="flex flex-col gap-sm">
          <button
            type="button"
            onClick={() => setPath('owner')}
            className="rounded-md bg-terracotta-500 px-md py-sm font-semibold text-cream-50 transition-colors hover:bg-terracotta-600"
          >
            I'm the owner
          </button>
          <button
            type="button"
            onClick={() => setPath('staff')}
            className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm font-semibold text-ink-800 transition-colors hover:border-terracotta-300"
          >
            I have an invite code
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">{path === 'owner' ? 'Tell us about your shop' : 'Join your shop'}</h1>
        <button type="button" onClick={() => setPath(null)} className="mt-xs text-sm text-terracotta-600 underline">
          Back
        </button>
      </div>

      {path === 'owner' ? (
        <OwnerOnboardingForm
          onSubmit={(values) => createWorkspaceMutation.mutate(values)}
          isSubmitting={createWorkspaceMutation.isPending}
          errorMessage={errorMessageFor(createWorkspaceMutation.error)}
          suggestedName={suggestedName}
        />
      ) : (
        <StaffOnboardingForm
          onSubmit={(values) => joinWorkspaceMutation.mutate(values)}
          isSubmitting={joinWorkspaceMutation.isPending}
          errorMessage={errorMessageFor(joinWorkspaceMutation.error)}
          suggestedName={suggestedName}
        />
      )}
    </div>
  );
}
