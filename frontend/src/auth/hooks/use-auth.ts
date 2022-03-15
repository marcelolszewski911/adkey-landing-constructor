import { useEffect } from "react";
import React from "react";
import { authMutations, authQueries } from "../queries";

export const useAuth = () => {
  const [token, setToken] = React.useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("accessToken");

    if (storedToken) {
      setToken(storedToken);
    }
  }, [setToken]);

  const { loginMutation } = authMutations.useLoginMutation(setToken);
  const { logoutMutation } = authMutations.useLogoutMutation(setToken);
  const currentUserQuery = authQueries.useCurrentUserQuery(token, setToken);

  return {
    user: currentUserQuery.data,

    loginMutation,
    logoutMutation,
    currentUserQuery,
  };
};
