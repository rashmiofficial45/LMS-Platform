"use client";

import { Children, Fragment, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./selection-heading.module.css";

function SelectionWord({ word, badgeBelow }: { word: string; badgeBelow: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [dimensions, setDimensions] = useState("");
  const hovered = dimensions !== "";

  function measure() {
    const box = frame.current?.getBoundingClientRect();
    if (box) setDimensions(`${Math.round(box.width)} × ${Math.round(box.height)}`);
  }

  useEffect(() => {
    if (!hovered || !frame.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [hovered]);

  return (
    <span
      className={styles.word}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          measure();
        }
      }}
      onPointerLeave={() => setDimensions("")}
    >
      {word}
      <span ref={frame} className={styles.frame} data-badge-below={badgeBelow || undefined} aria-hidden="true">
        <span className={styles.handle} />
        <span className={styles.handle} />
        <span className={styles.handle} />
        <span className={styles.handle} />
        {dimensions && <span className={styles.badge}>{dimensions}</span>}
      </span>
    </span>
  );
}

type SelectionHeadingProps = { id: string } & (
  | { text: string; children?: never; selection?: never; badgeBelow?: never }
  | { text?: never; children: ReactNode; selection: string; badgeBelow?: boolean }
);

export function SelectionHeading({ id, text, children, selection }: SelectionHeadingProps) {
  // Fast Refresh can retain the previous server-rendered children and selection props.
  const headingText = text ?? Children.toArray([children, selection]).map((part) => {
    if (isValidElement(part) && part.type === "br") return "\n";
    return typeof part === "string" ? part : "";
  }).join("");

  return (
    <h2 id={id} className={styles.heading}>
      {headingText.split("\n").map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 && <><br />{" "}</>}
          {line.trim().split(/\s+/).filter(Boolean).map((word, wordIndex) => (
            <Fragment key={wordIndex}>
              {wordIndex > 0 && " "}
              <SelectionWord word={word} badgeBelow={lineIndex > 0} />
            </Fragment>
          ))}
        </Fragment>
      ))}
    </h2>
  );
}
