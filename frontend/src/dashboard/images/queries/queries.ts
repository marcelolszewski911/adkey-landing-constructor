import { useQuery } from "@tanstack/react-query";
import { imageQueryKeys } from "./keys";
import { image } from "@/api/services";
import { toast } from "sonner";
import { ImageIndexQueryParams } from "@/api/types";

const useImagesQuery = (data: ImageIndexQueryParams) => {
  return useQuery({
    queryKey: [...imageQueryKeys.fetchImagesQueryKey, JSON.stringify(data)],
    queryFn: async () => {
      const res = await image.index({ params: { query: data ?? {} } });

      switch (res.status) {
        case 200:
          return { data: res.data, meta: res.meta };
        default:
          toast.error(
            res.message ||
              "Неизв�стная ошибка при получении списка изображений",
          );

          return null;
      }
    },
  });
};

const useImageQuery = (id: string) => {
  return useQuery({
    queryKey: [...imageQueryKeys.fetchImageQueryKey, id],
    queryFn: async () => {
      const res = await image.show({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res.data;
        default:
          toast.error(
            res.message || "Неизв�стная ошибка при получении изображения",
          );

          return null;
      }
    },
  });
};

const useDownloadImageQuery = (id: string) => {
  return useQuery({
    queryKey: [...imageQueryKeys.downloadImageQueryKey, id],
    queryFn: async () => {
      const res = await image.download({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res["image/webp"];
        default:
          toast.error("Неизв�стная ошибка при скачивании изображения");

          return null;
      }
    },
  });
};

export const imageQueries = {
  useImagesQuery,
  useImageQuery,
  useDownloadImageQuery,
};
