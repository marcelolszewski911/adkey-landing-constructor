import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { imageMutationKeys, imageQueryKeys } from "./keys";
import { image } from "@/api/services";
import { toast } from "sonner";

const useCreateImageMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: imageMutationKeys.createImageMutationKey,

    mutationFn: image.store,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при загрузке изображения");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Изображение успешно загружено");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при загрузке изображения",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            imageQueryKeys.fetchImagesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: imageMutationKeys.createImageMutationKey,
  });

  return { mutation, isMutating };
};

const useDeleteImageMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: imageMutationKeys.deleteImageMutationKey,

    mutationFn: image.destroy,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при удалении изображения");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Изображение успешно удалено");
          return;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при удалении изображения",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            imageQueryKeys.fetchImagesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: imageMutationKeys.deleteImageMutationKey,
  });

  return { mutation, isMutating };
};

const useEditImageMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: imageMutationKeys.editImageMutationKey,

    mutationFn: image.update,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при редактировании изображения");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Изображение успешно изменено");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при редактировании изображения",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            imageQueryKeys.fetchImagesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: imageMutationKeys.editImageMutationKey,
  });

  return { mutation, isMutating };
};

export const imageMutations = {
  useDeleteImageMutation,
  useCreateImageMutation,
  useEditImageMutation,
};
