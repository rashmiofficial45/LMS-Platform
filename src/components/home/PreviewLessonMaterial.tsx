import { Code2, ListChecks } from "lucide-react";
import styles from "./preview-lesson-material.module.css";

const structure = {
  language: "HTML",
  filename: "index.html",
  objective: "Give an event page a clear reading order using semantic HTML.",
  explanation: "Put the page title and date in a header, the agenda in main, and supporting information in a footer. Use one h1 for the page title and h2 for each major section so the outline makes sense before you add CSS.",
  code: `<header>
  <h1>Community design meetup</h1>
  <p>Saturday at 10 a.m.</p>
</header>
<main>
  <section aria-labelledby="agenda">
    <h2 id="agenda">Agenda</h2>
    <ul>
      <li>10:00 — Welcome</li>
      <li>10:15 — Design exercise</li>
    </ul>
  </section>
</main>`,
  exercise: "Add a Venue section to the page and give it an h2. Include the address and a short arrival instruction.",
  checkpoint: "With CSS disabled, the page reads in this order: event name, date, agenda, then venue.",
};

const responsive = {
  language: "CSS",
  filename: "styles.css",
  objective: "Make the event page usable on a phone and let wider layouts show more at once.",
  explanation: "Start with one column. Add a second column when there’s enough space for the main agenda and a smaller venue panel. Use the available width as the breakpoint so the layout adapts even in a narrow desktop window.",
  code: `.event-layout {
  display: grid;
  gap: 1.25rem;
  max-width: 64rem;
  margin-inline: auto;
  padding: 1rem;
}

@media (min-width: 48rem) {
  .event-layout {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }
}`,
  exercise: "Wrap the agenda and venue sections in a container with the event-layout class. Resize the browser to see when the two-column layout starts.",
  checkpoint: "At 320 pixels the venue sits below the agenda and the page fits without horizontal scrolling.",
};

function exampleFor(lessonTitle: string) {
  return lessonTitle.trim().toLowerCase() === "structure the page" ? structure : responsive;
}

export function getPreviewIntroduction(lessonTitle: string) {
  return exampleFor(lessonTitle).explanation;
}

export function PreviewLessonMaterial({ lessonTitle, introduction }: { lessonTitle?: string; introduction?: string }) {
  const material = lessonTitle ? exampleFor(lessonTitle) : undefined;

  if (!material) {
    return <div className={styles.material}>
      <h3 className={styles.notesHeading}>Lesson notes</h3>
      <p className={styles.introduction}>{introduction || "This lesson has no notes yet."}</p>
    </div>;
  }

  const title = lessonTitle?.trim().toLowerCase();
  const isSampleLesson = title === "structure the page" || title === "make the layout respond";
  return (
    <div className={styles.material}>
      {!isSampleLesson && <p className={styles.note}>General responsive layout example</p>}
      <p className={styles.introduction}>{introduction ?? material.explanation}</p>
      <h3 className={styles.notesHeading}>Lesson notes</h3>
      <p><strong>{material.objective}</strong></p>

      <section className={styles.example}>
        <div className={styles.exampleHeader}>
          <h4><Code2 size={18} aria-hidden="true" /> Worked example</h4>
          <span>{material.filename}</span>
        </div>
        <pre tabIndex={0} aria-label={`${material.language} example code`}><code>{material.code}</code></pre>
      </section>

      <section className={styles.practice}>
        <h4><ListChecks size={18} aria-hidden="true" /> Try it yourself</h4>
        <p>{material.exercise}</p>
        <p><strong>Check your work.</strong>{" "}{material.checkpoint}</p>
      </section>
    </div>
  );
}
