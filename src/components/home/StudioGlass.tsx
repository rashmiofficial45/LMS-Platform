"use client";

import { type ReactNode, useRef } from "react";
import { useDecorativeGlass } from "./useDecorativeGlass";
import styles from "./studio-features.module.css";

export function StudioGlass({ children }: { children: ReactNode }) {
  const preview = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);

  useDecorativeGlass(preview, lens);

  return (
    <div ref={preview} className={styles.visual} data-visual aria-hidden="true">
      <div ref={lens} className={styles.lens} />
      {/* Capture only the preview's artwork so the DOM text stays sharp. */}
      <div className={styles.visualContent} data-lg-ignore>{children}</div>
    </div>
  );
}
