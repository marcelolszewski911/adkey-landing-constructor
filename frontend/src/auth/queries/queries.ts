import { useQuery } from "@tanstack/react-query";
import { authQueryKeys } from "./keys";
import { auth } from "@/api/services";
import { toast } from "sonner";

const useCurrentUserQuery = (
  token: string | null,
  setToken: (token: string | null) => void,
) => {
  const currentUserQuery = useQuery({
    queryKey: authQueryKeys.currentUserQueryKey,

    queryFn: async () => {
      const res = await auth.me();

      switch (res.status) {
        case 200:
          return res.data;
        default:
          setToken(null);

          localStorage.removeItem("accessToken");

          toast.error(
            res.message
              ? res.message
              : "Неизвестная ошибка при получении информации об авторизованном пользователе",
          );

          return null;
      }
    },

    enabled: !!token,
  });

  return currentUserQuery;
};

export const authQueries = {
  useCurrentUserQuery,
};
