import { useSessionStore } from '@/features/auth/store';
import { LoginFlow } from '@/features/auth/LoginFlow';
import { OnboardingFlow } from '@/features/onboarding/OnboardingFlow';
import { AppRoutes } from './AppRoutes';

/** Routes the visitor to login, onboarding, or the app routes based on session state. */
export function RootGate() {
  const accessToken = useSessionStore((s) => s.accessToken);
  const workspace = useSessionStore((s) => s.workspace);

  if (!accessToken) return <LoginFlow />;
  if (!workspace) return <OnboardingFlow />;
  return <AppRoutes />;
}
