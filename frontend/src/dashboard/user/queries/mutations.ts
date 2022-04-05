import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { userMutationKeys } from "./keys";
import { user } from "@/api/services";

const useDeleteUserMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: userMutationKeys.deleteUserMutationKey,

    mutationFn: user.destroy,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при удалении пользователя");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Пользователь успешно удален");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при удалении пользователя",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes("users");
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: userMutationKeys.deleteUserMutationKey,
  });

  return { mutation, isMutating };
};

const useChangePasswordMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: userMutationKeys.resetPasswordMutationKey,

    mutationFn: user["change-password"],

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при сбросе пароля пользователя");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Пароль успешно сброшен");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при сбросе пароля пользователя",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes("users");
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: userMutationKeys.resetPasswordMutationKey,
  });

  return { mutation, isMutating };
};

const useEditUserMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: userMutationKeys.editUserMutationKey,

    mutationFn: user.update,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при редактировании пользователя");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Данные пользователя успешно изменены");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при редактировании пользователя",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes("users");
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: userMutationKeys.editUserMutationKey,
  });

  return { mutation, isMutating };
};

const useCreateUserMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: userMutationKeys.createUserMutationKey,

    mutationFn: user.store,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при создании пользователя");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Пользователь успешно создан");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при создании пользователя",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes("users");
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: userMutationKeys.createUserMutationKey,
  });

  return { mutation, isMutating };
};

export const userMutations = {
  useDeleteUserMutation,
  useChangePasswordMutation,
  useEditUserMutation,
  useCreateUserMutation,
};
