import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import type { Location } from "react-router-dom";
import { toast } from "sonner";
import authServices from "@/services/auth.service";
import { handleMutationError } from "@/utils/errorHandler";
import type { LoginType, RegisterType } from "@/types";
import { AUTH_KEYS, BRANCH_KEYS, USER_TYPES } from "@/constants";

// Default query options for current user
const currentUserQueryOptions = {
  staleTime: Infinity,
  gcTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
};

const useUser = () => {
  const { data: authData, isLoading } = useQuery({
    queryKey: [AUTH_KEYS.CURRENT_USER],
    queryFn: async () => {
      try {
        const res = await authServices.getCurrentUser();
        // Returns { user, meta }
        return res.data;
      } catch (error) {
        // Only treat explicit 401 as unauthenticated; let transient timeouts/cold-starts retry
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
    retry: (failureCount, error) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return false;
      }
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
    ...currentUserQueryOptions,
  });

  const is_app_admin = authData?.user?.user_type === USER_TYPES.ADMIN;
  const is_branch_admin = Boolean(authData?.meta?.is_branch_admin);
  const can_access_notices = is_app_admin || is_branch_admin;

  return {
    user: authData?.user ?? null,
    meta: authData?.meta ?? null,
    isAuthenticated: Boolean(authData?.user),
    isCheckingAuth: isLoading,
    is_app_admin,
    is_branch_admin,
    can_access_notices,
  };
};

// Register
const useRegister = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registerData: RegisterType) =>
      authServices.register(registerData),
    onSuccess: async (response) => {
      if (response.data?.emailConfirmationRequired) {
        toast.success(
          response.message ||
            "নিবন্ধন সফল হয়েছে! অনুগ্রহ করে আপনার ইমেইল চেক করে একাউন্ট ভেরিফাই করুন।",
          { duration: 8000 }
        );
        navigate("/login");
        return;
      }

      queryClient.setQueryData([AUTH_KEYS.CURRENT_USER], response.data);
      toast.success(response.message);
      navigate("/");
    },
    onError: (error: unknown) => {
      handleMutationError(error, "Registration failed");
    },
  });
};

// Login
const useLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (loginData: LoginType) => authServices.login(loginData),
    onSuccess: async (response) => {
      queryClient.setQueryData([AUTH_KEYS.CURRENT_USER], response.data);
      queryClient.invalidateQueries({ queryKey: [BRANCH_KEYS.MY_BRANCHES] });
      toast.success(response.message);

      // Extract original path from location state
      const state = location.state as { from?: Location };
      const from = state?.from?.pathname || "/";
      navigate(from, { replace: true });
    },
    onError: (error: unknown) => {
      handleMutationError(error, "Login failed");
    },
  });
};

// Logout
const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authServices.logout(),
    onSuccess: (response) => {
      queryClient.setQueryData([AUTH_KEYS.CURRENT_USER], null);
      queryClient.removeQueries({ queryKey: [AUTH_KEYS.CURRENT_USER] });
      queryClient.invalidateQueries({ queryKey: [BRANCH_KEYS.MY_BRANCHES] });
      toast.success(response?.message);
      navigate("/login");
    },
    onError: (error: unknown) => {
      queryClient.setQueryData([AUTH_KEYS.CURRENT_USER], null);
      handleMutationError(error, "Logout failed, signed out locally.");
      navigate("/login");
    },
  });
};

// Change Password
const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: { oldPassword: string; newPassword: string }) =>
      authServices.changePassword(data),
    onSuccess: (response) => {
      toast.success(response.message);
    },
    onError: (error: unknown) => {
      handleMutationError(error, "Change password failed");
    },
  });
};

const authHooks = {
  useUser,
  useRegister,
  useLogin,
  useLogout,
  useChangePassword,
} as const;

export default authHooks;
