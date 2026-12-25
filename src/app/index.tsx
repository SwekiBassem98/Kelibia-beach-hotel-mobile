import { Redirect } from 'expo-router';

import { useAuthStore } from '@/store/useAuthStore';

/**
 * Entry gate: decides between the welcome flow and the app. The animated splash
 * covers this redirect so there is never a flash of the wrong screen.
 */
export default function Index() {
  const hydrated = useAuthStore((state) => state.hydrated);
  const hasCompletedOnboarding = useAuthStore((state) => state.hasCompletedOnboarding);
  const session = useAuthStore((state) => state.session);

  if (!hydrated) return null;

  if (!hasCompletedOnboarding || !session) {
    return <Redirect href="/onboarding" />;
  }
  return <Redirect href="/home" />;
}
