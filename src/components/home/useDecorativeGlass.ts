"use client";

import type { GlassScene } from "@glass-sdk/liquid-glass";
import { type RefObject, useEffect } from "react";

export function useDecorativeGlass(
  rootRef: RefObject<HTMLDivElement | null>,
  lensRef: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const root = rootRef.current;
    const surface = lensRef.current;
    if (!root || !surface) return;

    const reducedEffects = window.matchMedia(
      "(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)",
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const documentRoot = document.documentElement;
    const appearance = () => documentRoot.classList.contains("dark") ? "dark" : "light";
    let scene: GlassScene | undefined;
    let loadPending = false;
    let hasApproachedViewport = false;
    let disposed = false;

    const updateLighting = () => {
      scene?.configure({ appearance: appearance(), specular: !reducedMotion.matches });
      scene?.invalidate(root);
    };

    const updateMaterial = async () => {
      if (reducedEffects.matches) {
        scene?.destroy();
        scene = undefined;
        return;
      }
      if (!hasApproachedViewport || disposed || scene || loadPending) return;

      loadPending = true;
      try {
        const { createGlassScene } = await import("@glass-sdk/liquid-glass");
        if (disposed || reducedEffects.matches) return;

        scene = createGlassScene({
          root,
          appearance: appearance(),
          adaptive: false,
          specular: !reducedMotion.matches,
        });
        scene.addSurface(surface, { material: "clear", smoothing: 0, bleed: 0 });
      } catch {
        scene?.destroy();
        scene = undefined;
      } finally {
        loadPending = false;
      }
    };

    const viewport = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      hasApproachedViewport = true;
      viewport.disconnect();
      void updateMaterial();
    }, { rootMargin: "240px" });
    viewport.observe(root);

    const theme = new MutationObserver(updateLighting);
    theme.observe(documentRoot, { attributes: true, attributeFilter: ["class"] });
    reducedMotion.addEventListener("change", updateLighting);
    reducedEffects.addEventListener("change", updateMaterial);

    return () => {
      disposed = true;
      viewport.disconnect();
      theme.disconnect();
      reducedMotion.removeEventListener("change", updateLighting);
      reducedEffects.removeEventListener("change", updateMaterial);
      scene?.destroy();
    };
  }, [rootRef, lensRef]);
}
