import { useQuery } from "@tanstack/react-query";
import { tagQueryKeys } from "./keys";
import { tag } from "@/api/services";
import { toast } from "sonner";
import { TagIndexQueryParams } from "@/api/types";

const useTagsQuery = (data: TagIndexQueryParams) => {
  return useQuery({
    queryKey: [...tagQueryKeys.fetchTagsQueryKey, JSON.stringify(data)],
    queryFn: async () => {
      const res = await tag.index({ params: { query: data ?? {} } });

      switch (res.status) {
        case 200:
          return { data: res.data, meta: res.meta };
        default:
          toast.error(
            res.message || "Неизв�стная ошибка при получении списка тегов",
          );

          return null;
      }
    },
  });
};

export const tagQueries = {
  useTagsQuery,
};
