import { Route } from "@/App";
import { AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Sidebar } from "@/dashboard/components/sidebar/sidebar";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import React from "react";
import { Outlet, useLocation } from "react-router-dom";

type PartialRecord<K extends keyof any, T> = {
  [P in K]?: T;
};

const pageData: PartialRecord<Route, { title: string; subtitle: string }> = {
  "/dashboard/users": {
    title: "Пользователи",
    subtitle: "Управление пользователями, ролями и разрешениями",
  },
  "/dashboard/sites": {
    title: "Сайты",
    subtitle: "Управление сайтами",
  },
  "/dashboard/templates": {
    title: "Шаблоны",
    subtitle: "Управление шаблонами",
  },
  "/dashboard/sites/constructor/:siteId": {
    title: "Конструктор",
    subtitle: "Конструктор сайта",
  },
};

export function DashboardLayout() {
  const { pathname } = useLocation();

  const { theme = "light", setTheme } = useTheme();

  const { title, subtitle } = React.useMemo(() => {
    const defaultValue = { title: "Dashboard", subtitle: "Dashboard" };

    if (pathname.includes("/dashboard/sites/constructor/")) {
      return {
        title: "Конструктор",
        subtitle: "Конструктор сайта",
      };
    }

    if (!(pathname in pageData)) {
      return defaultValue;
    }

    return pageData[pathname as Route] ?? defaultValue;
  }, [pathname]);

  return (
    <SidebarProvider>
      <Sidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />

          <div className="relative w-full text-sm grid grid-cols-[0_1fr] gap-y-0.5 items-start">
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription className="line-clamp-1">
              {subtitle}
            </AlertDescription>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </header>

        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
