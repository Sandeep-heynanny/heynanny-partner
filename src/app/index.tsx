import { Redirect } from 'expo-router';

import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';

/** Start: language (first launch), sign-in, or home. */
export default function Index() {
  const { signedIn } = useAuth();
  const { chosen } = useI18n();
  return <Redirect href={!chosen ? '/language' : signedIn ? '/home' : '/sign-in'} />;
}
