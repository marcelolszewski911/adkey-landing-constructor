import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { userQueryKeys } from "./keys";
import { UserIndexQueryParams } from "@/api/types";
import { user } from "@/api/services";

const useUsersQuery = (data: UserIndexQueryParams) => {
  return useQuery({
    queryKey: [...userQueryKeys.fetchUsersQueryKey, data],
    queryFn: async () => {
      const res = await user.index({ params: { query: data ?? {} } });

      switch (res.status) {
        case 200:
          return { data: res.data, meta: res.meta };
        default:
          toast.error(
            res.message ||
            "Неизвестная ошибка при получении списка пользователей",
          );
          return null;
      }
    },
  });
};

export const userQueries = {
  useUsersQuery,
};
