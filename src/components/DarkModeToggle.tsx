"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ModeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Set mounted flag after the component is mounted on the client.
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Avoid rendering theme-dependent UI until after the client has mounted.
  if (!mounted) {
    return null;
  }

  const isDark = theme === "dark";

  return (
    <Button
      className={className}
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Dark mode"
      aria-pressed={isDark}
    >
      {isDark ? (
        <Moon aria-hidden="true" className="size-5" />
      ) : (
        <Sun aria-hidden="true" className="size-5" />
      )}
    </Button>
  );
}
