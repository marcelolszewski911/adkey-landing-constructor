import { Outlet } from "react-router";
import { useAuth } from "@/auth/hooks/use-auth";
import { motion } from "motion/react";
import React from "react";
import { useTheme } from "next-themes";
import { Loader } from "@/components/ui/loader";

export const BaseLayout = () => {
  const { currentUserQuery } = useAuth();

  const [showLoader, setShowLoader] = React.useState(true);

  React.useEffect(() => {
    if (currentUserQuery.isLoading) {
      setShowLoader(true);
    }

    if (!currentUserQuery.isLoading) {
      const timeout = setTimeout(() => {
        setShowLoader(false);
      }, 300);

      return () => clearTimeout(timeout);
    }
  }, [currentUserQuery.isLoading]);

  const { theme } = useTheme();

  React.useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";

      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme as string);
  }, [theme]);

  return (
    <div className="relative w-full h-full">
      <Loader showLoader={showLoader} />

      <motion.div
        key="content"
        initial={{ opacity: 0 }}
        animate={{ opacity: showLoader ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        className="relative z-10"
      >
        <Outlet />
      </motion.div>
    </div>
  );
};
