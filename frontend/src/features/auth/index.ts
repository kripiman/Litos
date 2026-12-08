// API pública de la feature de sesión para el resto de la app.
export { GuestUpgradeBanner } from './components/GuestUpgradeBanner';
export { useDeleteAccount, useProfile, useSignOut, useSyncSessionWithProfile } from './queries';
export type { Profile } from './schemas';
export {
  useCurrentRole,
  useCurrentUser,
  useIsGuest,
  useSessionStore,
} from './session.store';
export { connectApiClientToSession, restoreSession } from './sessionLifecycle';
