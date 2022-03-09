import {
  Navigate,
  Route,
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
} from "react-router-dom";
import { LoginPage } from "./auth/pages/login-page";
import { ProtectedRoute } from "./auth/components/protected-route";
import { GuestRoute } from "./auth/components/guest-route";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/sonner";
import { BaseLayout } from "./layouts/base-layout";
import { DashboardLayout } from "./layouts/dashboard-layout";
import { UserPage } from "./dashboard/user/pages";
import { TemplatePage } from "./dashboard/templates/pages";
import { ThemeProvider } from "next-themes";
import { ConstructorPage, SitePage } from "./dashboard/sites/pages";

export const AppRoutes = {
  templates: "/dashboard/templates",
  sites: "/dashboard/sites",
  constructor: "/dashboard/sites/constructor/:siteId",
  users: "/dashboard/users",
  dashboard: "/dashboard",
  login: "/auth/login",
} as const;

export type Route = (typeof AppRoutes)[keyof typeof AppRoutes];

const queryClient = new QueryClient();

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<BaseLayout />}>
      <Route
        path={AppRoutes.dashboard}
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to={AppRoutes.sites} replace />} />
        <Route path={AppRoutes.templates} element={<TemplatePage />} />
        <Route path={AppRoutes.sites} element={<SitePage />} />
        <Route path={AppRoutes.users} element={<UserPage />} />
        <Route
          path={AppRoutes.constructor}
          element={
            <ProtectedRoute>
              <ConstructorPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path={AppRoutes.login}
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />

      <Route path="*" element={<Navigate to={AppRoutes.sites} replace />} />
    </Route>,
  ),
);

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        {/* Use RouterProvider with your created router */}
        <RouterProvider router={router} />
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
