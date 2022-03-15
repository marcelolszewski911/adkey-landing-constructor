import { Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/use-auth";
import { AppRoutes, type Route } from "@/App";
import { RoleName } from "@/api/const";

type Props = {
  minRole?: RoleName;
  redirectTo?: Route;
};

export const ProtectedRoute = (props: React.PropsWithChildren<Props>) => {
  const { user } = useAuth();

  const { pathname } = useLocation();

  if (
    !user ||
    (props.minRole && !user.roles.find((role) => role.name === props.minRole))
  ) {
    return (
      <Navigate
        to={props.redirectTo ?? AppRoutes.login.concat(`?from=${pathname}`)}
        replace
      />
    );
  }

  return props.children;
};
