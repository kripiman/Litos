import type { ReactElement } from 'react';
import { AccountCreatedScreen } from '@/features/auth/screens/AccountCreatedScreen';
import { useProgress } from '@/features/progress';
import type { RootScreenProps } from './types';

export function AccountCreatedRoute(props: RootScreenProps<'AccountCreated'>): ReactElement {
  const progress = useProgress();
  return <AccountCreatedScreen {...props} progress={progress.data} />;
}
