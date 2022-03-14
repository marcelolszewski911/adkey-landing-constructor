import { Navigate, useSearchParams } from "react-router";
import { useAuth } from "../hooks/use-auth";
import { AppRoutes, type Route } from "@/App";
import React from "react";

type Props = {
  redirectTo?: Route;
};

export const GuestRoute = (props: React.PropsWithChildren<Props>) => {
  const { user } = useAuth();

  const [searchParams] = useSearchParams();

  const from = React.useMemo(() => searchParams.get("from"), [searchParams]);

  if (user) {
    return (
      <Navigate to={props.redirectTo ?? from ?? AppRoutes.dashboard} replace />
    );
  }

  return props.children;
};
