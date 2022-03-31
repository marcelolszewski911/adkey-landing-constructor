import { Site, SiteIndexQueryParams } from "@/api/types";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { siteQueryKeys } from "./keys";
import { site } from "@/api/services/site";
import { toast } from "sonner";

const useSiteQuery = (
  id: string | undefined,
  options?: Omit<UseQueryOptions<Site | null>, "queryKey" | "queryFn">,
) => {
  return useQuery({
    ...options,
    queryKey: [...siteQueryKeys.fetchSiteQueryKey, id],
    queryFn: async () => {
      if (!id) return null;

      const res = await site.show({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res.data;
        default:
          toast.error(res.message || "Неизв�стная ошибка при получении сайта");

          return null;
      }
    },
  });
};

const useSitesQuery = (data: SiteIndexQueryParams) => {
  return useQuery({
    queryKey: [...siteQueryKeys.fetchSitesQueryKey, JSON.stringify(data)],
    queryFn: async () => {
      const res = await site.index({ params: { query: data ?? {} } });

      switch (res.status) {
        case 200:
          return { data: res.data, meta: res.meta };
        default:
          toast.error(
            res.message || "Неизв�стная ошибка при получении списка сайтов",
          );

          return null;
      }
    },
  });
};

const useGenerateSiteZipQuery = (id: string) => {
  return useQuery({
    queryKey: [...siteQueryKeys.generateSiteZipQueryKey, id],
    enabled: false,
    queryFn: async () => {
      const res = await site["generate-zip"]({ params: { path: { id } } });

      switch (res.status) {
        case 200:
          return res["application/zip"];
        default:
          toast.error(
            res.message || "Неизвестная ошибка при получении архива сайта",
          );

          return null;
      }
    },
  });
};

export const siteQueries = {
  useSiteQuery,
  useSitesQuery,
  useGenerateSiteZipQuery,
};
