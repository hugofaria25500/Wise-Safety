import { useQueryClient } from '@tanstack/react-query';
import {
  useAcceptInvitation as useAcceptInvitationRequest,
  useLogin as useLoginRequest,
  useLogout as useLogoutRequest,
  useRegister as useRegisterRequest,
} from '@/api/generated/auth/auth';
import { useAuthStore } from '@/stores/auth-store';

/** Logs in and stores the session. Redirect happens automatically (see GuestOnly). */
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);
  return useLoginRequest({ mutation: { onSuccess: setSession } });
}

/** Accepts an invitation (chooses the password) and logs in. */
export function useAcceptInvitation() {
  const setSession = useAuthStore((state) => state.setSession);
  return useAcceptInvitationRequest({ mutation: { onSuccess: setSession } });
}

/** Creates the account and logs in. */
export function useRegister() {
  const setSession = useAuthStore((state) => state.setSession);
  return useRegisterRequest({ mutation: { onSuccess: setSession } });
}

/**
 * Logs out: revokes the refresh token on the server, then forgets everything locally — even if
 * the server call fails, the user must end up logged out.
 */
export function useLogout() {
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);
  return useLogoutRequest({
    mutation: {
      onSettled: () => {
        clearSession();
        queryClient.clear();
      },
    },
  });
}
