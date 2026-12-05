// Adapted from Aceternity UI's Bento Grid registry component by Manu Arora.
// https://ui.aceternity.com/registry/bento-grid.json
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title: ReactNode;
  description: ReactNode;
  header?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <article className={cn("row-span-1 flex min-w-0 flex-col justify-between", className)}>
      <div>
        {icon}
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {header}
    </article>
  );
}
