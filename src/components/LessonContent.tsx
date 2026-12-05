import { PortableText } from "next-sanity";
import type { ComponentProps } from "react";
import type { Lesson } from "../../sanity.types";
import { LoomEmbed } from "./LoomEmbed";
import VideoPlayer from "./VideoPlayer";

const notesComponents: ComponentProps<typeof PortableText>["components"] = {
  block: {
    normal: ({ children }) => <p className="leading-relaxed">{children}</p>,
    h1: ({ children }) => <h3 className="mt-6 text-xl font-semibold">{children}</h3>,
    h2: ({ children }) => <h3 className="mt-6 text-xl font-semibold">{children}</h3>,
    h3: ({ children }) => <h4 className="mt-4 text-lg font-semibold">{children}</h4>,
    h4: ({ children }) => <h5 className="mt-4 font-semibold">{children}</h5>,
    h5: ({ children }) => <h6 className="mt-4 font-semibold">{children}</h6>,
    h6: ({ children }) => <h6 className="mt-4 font-semibold">{children}</h6>,
    blockquote: ({ children }) => <blockquote className="border-l-2 border-foreground pl-4 italic">{children}</blockquote>,
  },
  marks: {
    link: ({ children, value }) => value?.href ? (
      <a href={value.href} className="underline underline-offset-2 hover:decoration-2" target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ) : children,
    code: ({ children }) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm">{children}</code>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
  },
};

export function LessonContent({ lesson }: {
  lesson: Pick<Lesson, "_id" | "videoUrl" | "loomUrl" | "content">;
}) {
  const videoUrl = lesson.videoUrl?.trim();
  const loomUrl = lesson.loomUrl?.trim();
  // Older lessons can contain empty blocks without a children array.
  const notes = lesson.content?.filter((block) => Array.isArray(block.children)) ?? [];
  const hasNotes = notes.some((block) => block.children?.some((span) => span.text?.trim()));

  return (
    <>
      {(videoUrl || loomUrl) && (
        <section aria-labelledby="lesson-video-title" className="space-y-3">
          <h2 id="lesson-video-title" className="text-xl font-semibold">Lesson video</h2>
          {videoUrl && <VideoPlayer key={lesson._id} url={videoUrl} />}
          {loomUrl && <LoomEmbed shareUrl={loomUrl} />}
        </section>
      )}
      {hasNotes && (
        <section aria-labelledby="lesson-notes-title" className="space-y-3">
          <h2 id="lesson-notes-title" className="text-xl font-semibold">Lesson notes</h2>
          <div className="max-w-prose space-y-3 break-words">
            <PortableText value={notes} components={notesComponents} />
          </div>
        </section>
      )}
    </>
  );
}
