import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { tagMutationKeys, tagQueryKeys } from "./keys";
import { tag } from "@/api/services";
import { toast } from "sonner";

const useCreateTagMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: tagMutationKeys.createTagMutationKey,

    mutationFn: tag.store,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при создании тега");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Тег успешно создан");
          return res.data;
        default:
          toast.error(res.message || "Неизвестная ошибка при создании тега");
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(tagQueryKeys.fetchTagsQueryKey.at(0));
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: tagMutationKeys.createTagMutationKey,
  });

  return { mutation, isMutating };
};

const useDeleteTagMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: tagMutationKeys.deleteTagMutationKey,

    mutationFn: tag.destroy,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при удалении тега");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Тег успешно удален");
          return;
        default:
          toast.error(res.message || "Неизвестная ошибка при удалении тега");
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(tagQueryKeys.fetchTagsQueryKey.at(0));
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: tagMutationKeys.deleteTagMutationKey,
  });

  return { mutation, isMutating };
};

const useEditTagMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: tagMutationKeys.editTagMutationKey,

    mutationFn: tag.update,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при редактировании тега");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Тег успешно изменен");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при редактировании тега",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(tagQueryKeys.fetchTagsQueryKey.at(0));
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: tagMutationKeys.editTagMutationKey,
  });

  return { mutation, isMutating };
};

export const tagMutations = {
  useDeleteTagMutation,
  useCreateTagMutation,
  useEditTagMutation,
};
