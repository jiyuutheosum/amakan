import { GoogleSignInButton } from './components/GoogleSignInButton';
import { useVerifyGoogleLogin } from './hooks/useAuth';
import { ApiError } from '@/shared/lib/api-client';

function errorMessageFor(error: unknown): string | undefined {
  return error instanceof ApiError ? error.message : undefined;
}

export function LoginFlow() {
  const verifyGoogleLoginMutation = useVerifyGoogleLogin();

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream-100">
      {/* Diamond-weave texture — same pattern as index.css body rule, applied
          explicitly here since this screen's own opaque background would
          otherwise paint over the body-level one. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(45deg,theme(colors.cream.200)_0,theme(colors.cream.200)_1px,transparent_1px,transparent_12px),repeating-linear-gradient(-45deg,theme(colors.cream.200)_0,theme(colors.cream.200)_1px,transparent_1px,transparent_12px)]"
      />

      <div className="relative flex min-h-screen flex-col">
        <header className="border-b border-cream-300/80 bg-cream-50/90 px-lg py-md backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center gap-xs">
            <img src="/amalogo.png" alt="Amakan" className="h-8 w-8" />
            <span className="font-display text-xl font-semibold text-ink-900">amakan</span>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-lg py-2xl">
          <div className="w-full max-w-sm rounded-lg border border-cream-300 bg-cream-50 p-xl shadow-[0_12px_32px_-16px_rgba(51,43,35,0.25)]">
            <div className="flex flex-col items-center gap-md text-center">
              <span className="rounded-full border border-terracotta-300 bg-terracotta-50 px-md py-xs text-xs font-semibold uppercase tracking-wide text-terracotta-700">
                Sign In
              </span>
              <div>
                <h1 className="text-2xl font-semibold text-ink-900">Welcome to Amakan</h1>
                <p className="mt-xs text-ink-600">Sign in to start logging your orders.</p>
              </div>
            </div>

            <div className="mt-lg flex flex-col items-center gap-sm">
              <GoogleSignInButton
                onCredential={(idToken) => verifyGoogleLoginMutation.mutate(idToken)}
                isSubmitting={verifyGoogleLoginMutation.isPending}
                errorMessage={errorMessageFor(verifyGoogleLoginMutation.error)}
              />
              <p className="text-xs text-ink-400">No setup fees. Your data stays private.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
