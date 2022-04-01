import { toast } from "sonner";
import { templateQueryKeys } from "./keys";
import { useQuery } from "@tanstack/react-query";
import { TemplateIndexQueryParams } from "@/api/types";
import { template } from "@/api/services";

export const useTemplatesQuery = (data: TemplateIndexQueryParams) => {
  return useQuery({
    queryKey: [...templateQueryKeys.fetchTemplatesQueryKey, data],
    queryFn: async () => {
      const res = await template.index({ params: { query: data ?? {} } });

      switch (res.status) {
        case 200:
          return { data: res.data, meta: res.meta };
        default:
          toast.error(
            res.message || "Неизв�стная ошибка при получении списка шаблонов",
          );
          return null;
      }
    },
  });
};

const useTemplateDownloadQuery = (id: string) => {
  return useQuery({
    queryKey: [...templateQueryKeys.downloadTemplateQueryKey, id],
    enabled: false,
    queryFn: async () => {
      const res = await template.download({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res["application/zip"];
        default:
          toast.error(
            res.message || "Неизвестная ошибка при получении архива шаблона",
          );
      }
    },
  });
};

export const templateQueries = {
  useTemplatesQuery,
  useTemplateDownloadQuery,
};
