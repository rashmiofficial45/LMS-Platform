"use client";

import { useEffect } from "react";

export function RestoreCatalogAnchor() {
  useEffect(() => {
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (window.location.hash !== "#courses" || navigation?.type !== "reload") return;

    let frame = 0;
    function restoreAnchor() {
      frame = window.requestAnimationFrame(() => {
        const catalog = document.getElementById("courses");
        if (
          window.location.hash === "#courses" &&
          window.scrollY === 0 &&
          catalog &&
          catalog.getBoundingClientRect().top >= window.innerHeight
        ) {
          // WebKit can leave the fragment at the document top after a streamed reload.
          catalog.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    }

    if (document.readyState === "complete") restoreAnchor();
    else window.addEventListener("load", restoreAnchor, { once: true });

    return () => {
      window.removeEventListener("load", restoreAnchor);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
