import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSessionStore } from '@/features/auth';
import { queryRoots } from '@/shared/api/queryKeys';
import type { User } from '@/shared/model/user';
import { type ProfileChanges, updateProfile } from './api';

export function useUpdateProfile(): UseMutationResult<User, Error, ProfileChanges> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: async (user) => {
      useSessionStore.getState().updateUser(user);
      await queryClient.invalidateQueries({ queryKey: queryRoots.profile });
    },
  });
}
