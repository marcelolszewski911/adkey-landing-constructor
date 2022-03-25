import { Route } from "@/App";
import { Earth, LayoutTemplate, Users } from "lucide-react";
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { SidebarUser } from "./sidebar-user";
import Logo from "@/assets/logo.svg?react";
import { RoleName } from "@/api/const";
import { useAuth } from "@/auth/hooks/use-auth";

type NavigationItem = {
  title: string;
  icon: React.ForwardRefExoticComponent<React.SVGProps<SVGSVGElement>>;
  url: Route;
  role: RoleName;
};

const navigationItems: NavigationItem[] = [
  {
    title: "Сайты",
    icon: Earth,
    url: "/dashboard/sites",
    role: "user",
  },
  {
    title: "Шаблоны",
    icon: LayoutTemplate,
    url: "/dashboard/templates",
    role: "user",
  },
  {
    title: "Пользователи",
    icon: Users,
    url: "/dashboard/users",
    role: "admin",
  },
];

export const Sidebar = () => {
  const { pathname } = useLocation();

  const { user } = useAuth();

  if (!user) return null;

  return (
    <ShadcnSidebar
      variant="inset"
      collapsible="icon"
      key={JSON.stringify(user)}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              disabled
              className="disabled:opacity-100"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg shrink-0">
                <Logo />
              </div>
              <div className="flex flex-col gap-0.5 leading-none shrink">
                <span className="font-semibold">Landing Constructor</span>
                <span className="">v1.0.0</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Навигация</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map(
                (item) =>
                  user.roles.find((r) => r.name === item.role) && (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname.includes(item.url)}
                      >
                        <Link to={item.url}>
                          <item.icon className="size-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarUser />
      </SidebarFooter>

      <SidebarRail />
    </ShadcnSidebar>
  );
};
