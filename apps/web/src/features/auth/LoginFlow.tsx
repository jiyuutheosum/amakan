import { GoogleSignInButton } from './components/GoogleSignInButton';
import { useVerifyGoogleLogin } from './hooks/useAuth';
import { ApiError } from '@/shared/lib/api-client';

function errorMessageFor(error: unknown): string | undefined {
  return error instanceof ApiError ? error.message : undefined;
}

export function LoginFlow() {
  const verifyGoogleLoginMutation = useVerifyGoogleLogin();

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">Welcome to Amakan</h1>
        <p className="mt-xs text-ink-600">Track your made-to-order business, without the sticky notes.</p>
      </div>

      <GoogleSignInButton
        onCredential={(idToken) => verifyGoogleLoginMutation.mutate(idToken)}
        isSubmitting={verifyGoogleLoginMutation.isPending}
        errorMessage={errorMessageFor(verifyGoogleLoginMutation.error)}
      />
    </div>
  );
}
