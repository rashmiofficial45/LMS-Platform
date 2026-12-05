// src/components/DisableDraftMode.tsx

"use client";

import { useDraftModeEnvironment } from "next-sanity/hooks";
import { useRouter } from "next/navigation";

export function DisableDraftMode() {
    const environment = useDraftModeEnvironment();
    const router = useRouter();

    // Only show the disable draft mode button when outside of Presentation Tool
    if (environment !== "live" && environment !== "unknown") {
        return null;
    }

    const handleClick = async () => {
        await fetch("/api/draft-mode/disable");
        router.refresh();
    };

    return (
        <button
            onClick={handleClick}
            className="fixed right-4 bottom-4 z-50 border border-border bg-background px-4 py-2 text-foreground"
        >
            Disable Draft Mode
        </button>
    );
}
