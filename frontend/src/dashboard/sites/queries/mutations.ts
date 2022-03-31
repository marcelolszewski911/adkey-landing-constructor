import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { siteMutationKeys, siteQueryKeys } from "./keys";
import { site } from "@/api/services";
import { toast } from "sonner";

const useCreateSiteMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: siteMutationKeys.createSiteMutationKey,

    mutationFn: site.store,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при создании сайта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Сайт успешно создан");
          return res.data;
        default:
          toast.error(res.message || "Неизвестная ошибка при создании сайта");
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            siteQueryKeys.fetchSitesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: siteMutationKeys.createSiteMutationKey,
  });

  return { mutation, isMutating };
};

const useDeleteSiteMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: siteMutationKeys.deleteSiteMutationKey,

    mutationFn: site.destroy,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при удалении сайта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Сайт успешно удален");
          return;
        default:
          toast.error(res.message || "Неизвестная ошибка при удалении сайта");
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            siteQueryKeys.fetchSitesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: siteMutationKeys.deleteSiteMutationKey,
  });

  return { mutation, isMutating };
};

const useEditSiteMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: siteMutationKeys.editSiteMutationKey,

    mutationFn: site.update,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при редактировании сайта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Сайт успешно изменен");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при редактировании сайта",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            siteQueryKeys.fetchSitesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: siteMutationKeys.editSiteMutationKey,
  });

  return { mutation, isMutating };
};

const useDuplicateSiteMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: siteMutationKeys.createSiteMutationKey,

    mutationFn: site.duplicate,

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при дублировании сайта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Сайт успешно дублирован");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при дублировании сайта",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            siteQueryKeys.fetchSitesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: siteMutationKeys.duplicateSiteMutationKey,
  });

  return { mutation, isMutating };
};

const useDeploySiteMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: siteMutationKeys.deploySiteMutationKey,

    mutationFn: site["deploy"],

    onError: (error) => {
      console.log(error);
      toast.error("Неизвестная ошибка при развертывании сайта");
    },

    onSuccess: (res) => {
      switch (res.status) {
        case 200:
          toast.success("Сайт успешно развернут");
          return res.data;
        default:
          toast.error(
            res.message || "Неизвестная ошибка при развертывании сайта",
          );
          return;
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes(
            siteQueryKeys.fetchSitesQueryKey.at(0),
          );
        },
      });
    },
  });

  const isMutating = useIsMutating({
    mutationKey: siteMutationKeys.deploySiteMutationKey,
  });

  return { mutation, isMutating };
};

export const siteMutations = {
  useDeleteSiteMutation,
  useEditSiteMutation,
  useCreateSiteMutation,
  useDuplicateSiteMutation,
  useDeploySiteMutation,
};
