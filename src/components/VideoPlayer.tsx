"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Play } from "lucide-react";

const ReactPlayer = dynamic(() => import("react-player/lazy"), {
  ssr: false,
  loading: () => <p role="status">Loading video…</p>,
});

export default function VideoPlayer({ url }: { url: string }) {
  const [activeUrl, setActiveUrl] = useState<string>();

  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-lg bg-muted">
      {activeUrl === url ? (
        <ReactPlayer
          url={url}
          width="100%"
          height="100%"
          controls
          playing
          playsinline
        />
      ) : (
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground"
          onClick={() => setActiveUrl(url)}
        >
          <Play aria-hidden="true" className="size-4" />
          Play video
        </button>
      )}
    </div>
  );
}
