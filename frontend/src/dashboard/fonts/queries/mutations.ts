import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { fontMutationKeys, fontQueryKeys } from "./keys";
import { font } from "@/api/services";
import { toast } from "sonner";

const useCreateFontMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: fontMutationKeys.createFontMutationKey,

    mutationFn: font.store,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при загрузке шрифта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шрифт успешно загружен");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при загрузке шрифта",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            fontQueryKeys.fetchFontsQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: fontMutationKeys.createFontMutationKey,
  });

  return { mutation, isMutating };
};

const useDeleteFontMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: fontMutationKeys.deleteFontMutationKey,

    mutationFn: font.destroy,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при удалении шрифта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шрифт успешно удален");
          return;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при удалении шрифта",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            fontQueryKeys.fetchFontsQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: fontMutationKeys.deleteFontMutationKey,
  });

  return { mutation, isMutating };
};

const useEditFontMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: fontMutationKeys.editFontMutationKey,

    mutationFn: font.update,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при редактировании шрифта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Шрифт успешно изменен");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при редактировании шрифта",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            fontQueryKeys.fetchFontsQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: fontMutationKeys.editFontMutationKey,
  });

  return { mutation, isMutating };
};

export const fontMutations = {
  useDeleteFontMutation,
  useCreateFontMutation,
  useEditFontMutation,
};
