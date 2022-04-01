import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { templateMutationKeys, templateQueryKeys } from "./keys";
import { template } from "@/api/services";

const useCreateTemplateMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: template.store,

    mutationKey: templateMutationKeys.createTemplateMutationKey,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при создании шаблона");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шаблон успешно создан");
          return res.data;
        case 422:
          return;
        default:
          toast.error(res.message || "Неизвестная ошибка при создании шаблона");
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            templateQueryKeys.fetchTemplatesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: templateMutationKeys.createTemplateMutationKey,
  });

  return { mutation, isMutating };
};

export const useDeleteTemplateMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: templateMutationKeys.deleteTemplateMutationKey,

    mutationFn: template.destroy,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при удалении шаблона");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шаблон успешно удален");
          return;
        default:
          toast.error(res.message || "Неизвестная ошибка при удалении шаблона");
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            templateQueryKeys.fetchTemplatesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: templateMutationKeys.deleteTemplateMutationKey,
  });

  return { mutation, isMutating };
};

export const useRestoreTemplateMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: templateMutationKeys.restoreTemplateMutationKey,

    mutationFn: template.restore,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при восстановлении шаблона");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шаблон восстановлен");
          return;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при восстановлении шаблона",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            templateQueryKeys.fetchTemplatesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: templateMutationKeys.restoreTemplateMutationKey,
  });

  return { mutation, isMutating };
};

export const useEditTemplateMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: templateMutationKeys.editTemplateMutationKey,

    mutationFn: template.update,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при редактировании шаблона");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шаблон успешно изменен");
          return res.data;
        case 422:
          const errors: string[] = [];

          Object.entries(res.errors).forEach(([key, value]) => {
            errors.push(`${key}: ${value}`);
          });

          toast.error(errors.join("\n"));

          return;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при редактировании шаблона",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            templateQueryKeys.fetchTemplatesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: templateMutationKeys.editTemplateMutationKey,
  });

  return { mutation, isMutating };
};

export const templateMutations = {
  useDeleteTemplateMutation,
  useCreateTemplateMutation,
  useRestoreTemplateMutation,
  useEditTemplateMutation,
};
