import { useQuery } from "@tanstack/react-query";
import { fontQueryKeys } from "./keys";
import { font } from "@/api/services";
import { toast } from "sonner";
import { FontIndexQueryParams } from "@/api/types";

const useFontsQuery = (data: FontIndexQueryParams) => {
  return useQuery({
    queryKey: [...fontQueryKeys.fetchFontsQueryKey, JSON.stringify(data)],
    queryFn: async () => {
      const res = await font.index({ params: { query: data ?? {} } });

      switch (res.status) {
        case 200:
          return { data: res.data, meta: res.meta };
        default:
          toast.error(
            res.message || "Неизв�стная ошибка при получении списка шрифтов",
          );

          return null;
      }
    },
  });
};

const useFontQuery = (id: string) => {
  return useQuery({
    queryKey: [...fontQueryKeys.fetchFontQueryKey, id],
    queryFn: async () => {
      const res = await font.show({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res.data;
        default:
          toast.error(res.message || "Неизв�стная ошибка при получении шрифта");

          return null;
      }
    },
  });
};

const useDownloadFontQuery = (id: string) => {
  return useQuery({
    queryKey: [...fontQueryKeys.downloadFontQueryKey, id],
    queryFn: async () => {
      const res = await font.download({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res["application/font"];
        default:
          toast.error("Неизв�стная ошибка при скачивании шрифта");

          return null;
      }
    },
  });
};

export const fontQueries = {
  useFontsQuery,
  useFontQuery,
  useDownloadFontQuery,
};
