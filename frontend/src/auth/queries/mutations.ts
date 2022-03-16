import {
  useMutation,
  useQueryClient,
  useIsMutating,
} from "@tanstack/react-query";
import { auth } from "@/api/services";
import { toast } from "sonner";
import { authMutationKeys, authQueryKeys } from "./keys";

const useLoginMutation = (setToken: (token: string | null) => void) => {
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationKey: authMutationKeys.loginMutationKey,

    mutationFn: auth.login,

    onError: (error) => {
      console.log(error);

      setToken(null);
      queryClient.setQueryData(authQueryKeys.currentUserQueryKey, null);
      localStorage.removeItem("accessToken");

      toast.error("Неизвестная ошибка при входе");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          setToken(res.token);
          localStorage.setItem("accessToken", res.token);
          return res.user;
        default:
          toast.error(res.message || "Неизвестная ошибка при входе");
          return;
      }
    },
  });

  const isMutating = useIsMutating({
    mutationKey: authMutationKeys.loginMutationKey,
  });

  return { loginMutation, isMutating };
};

const useLogoutMutation = (setToken: (token: string | null) => void) => {
  const queryClient = useQueryClient();

  const logoutMutation = useMutation({
    mutationFn: auth.logout,

    onError: (error) => {
      console.log(error);

      setToken(null);
      queryClient.setQueryData(["user"], null);
      localStorage.removeItem("accessToken");

      toast.error("Неизвестная ошибка при выходе");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          setToken(null);
          queryClient.setQueryData(authQueryKeys.currentUserQueryKey, null);
          localStorage.removeItem("accessToken");
          return;
        default:
          toast.error(res.message || "Неизвестная ошибка при выходе");
          return;
      }
    },
  });

  const isMutating = useIsMutating({
    mutationKey: authMutationKeys.logoutMutationKey,
  });

  return { logoutMutation, isMutating };
};

export const authMutations = {
  useLoginMutation,
  useLogoutMutation,
};
