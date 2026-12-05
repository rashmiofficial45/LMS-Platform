"use client";

import { useEffect, type ComponentProps } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

function MigrateSystemTheme() {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (theme === "system") {
      setTheme("light");
    } else if (theme === "light") {
      // next-themes only removes classes for themes the app currently supports.
      document.documentElement.classList.remove("system");
    }
  }, [theme, setTheme]);

  return null;
}

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <MigrateSystemTheme />
      {children}
    </NextThemesProvider>
  );
}
