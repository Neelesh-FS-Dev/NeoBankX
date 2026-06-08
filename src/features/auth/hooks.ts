import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/endpoints';
import { queryClient } from '../../api/queryClient';
import { useAuthStore } from '../../store/authStore';
import type { LoginForm, SignupForm } from './schema';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (form: LoginForm) => authApi.login(form),
    onSuccess: (res) => setAuth(res),
  });
}

export function useSignup() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (form: SignupForm) => authApi.register(form),
    onSuccess: (res) => setAuth(res),
  });
}

export function useLogout() {
  const { refreshToken, clearAuth } = useAuthStore.getState();
  return useMutation({
    mutationFn: async () => {
      if (refreshToken) await authApi.logout(refreshToken).catch(() => undefined);
    },
    onSettled: () => {
      clearAuth();
      queryClient.clear();
    },
  });
}
