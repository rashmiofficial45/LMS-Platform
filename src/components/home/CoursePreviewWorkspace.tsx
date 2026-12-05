"use client";

import { ArrowLeft, ArrowUpRight, ChevronDown, Circle, CircleCheck, GraduationCap, PanelLeftClose, PanelLeftOpen, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { ModeToggle } from "@/components/DarkModeToggle";
import { getPreviewIntroduction, PreviewLessonMaterial } from "./PreviewLessonMaterial";
import { orderPreviewDocuments, type PreviewCourse, type PreviewDocument, type PreviewDocuments, type PreviewModule } from "./preview-documents";
import { PreviewAdminWorkspace } from "./PreviewAdminWorkspace";
import styles from "./course-preview.module.css";

type CoursePreviewWorkspaceProps = {
  courseHref: string;
  course: PreviewCourse;
  modules: PreviewModule[];
};

const emptyProgress = "[]";
const progressChanged = "wehub-preview-progress";
const sidebarId = "course-preview-outline";
const previewHash = { student: "#course-preview", admin: "#admin-preview" };
type PreviewMode = keyof typeof previewHash;

function subscribeToProgress(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(progressChanged, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(progressChanged, listener);
  };
}

function getServerProgress() {
  return emptyProgress;
}

function parseProgress(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function usePreviewProgress(courseId: string) {
  const storageKey = `wehub:course-preview:${courseId}`;
  const [sessionProgress, setSessionProgress] = useState<string[]>();
  const readProgress = useCallback(() => {
    try {
      return localStorage.getItem(storageKey) ?? emptyProgress;
    } catch {
      return emptyProgress;
    }
  }, [storageKey]);
  const stored = useSyncExternalStore(subscribeToProgress, readProgress, getServerProgress);

  function toggleProgress(lessonId: string) {
    const completed = new Set(sessionProgress ?? parseProgress(readProgress()));
    if (completed.has(lessonId)) completed.delete(lessonId);
    else completed.add(lessonId);
    const next = [...completed];

    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSessionProgress(undefined);
      window.dispatchEvent(new Event(progressChanged));
    } catch {
      setSessionProgress(next);
    }
  }

  return {
    completed: new Set(sessionProgress ?? parseProgress(stored)),
    toggleProgress,
  };
}

function countLabel(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export function CoursePreviewWorkspace({ course, courseHref, modules }: CoursePreviewWorkspaceProps) {
  const { completed, toggleProgress } = usePreviewProgress(course._id);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mode, setMode] = useState<PreviewMode>("student");
  const [{ published, drafts, unpublished }, setDocuments] = useState<{
    published: PreviewDocuments;
    drafts: PreviewDocuments;
    unpublished: PreviewDocuments;
  }>(() => ({
    published: Object.fromEntries([
      [course._id, course],
      ...modules.flatMap((module) => module.lessons.map((lesson) => [lesson.id, {
        _id: lesson.id,
        _type: "lesson",
        title: lesson.title,
        description: getPreviewIntroduction(lesson.title),
        sourceTitle: lesson.title,
        moduleId: module.id,
      }])),
    ]),
    drafts: {},
    unpublished: {},
  }));
  const [selectedLessonId, setSelectedLessonId] = useState<string>();
  const currentCourse = published[course._id];
  const publishedCourse = currentCourse?._type === "course" ? currentCourse : undefined;
  const publishedLessons = orderPreviewDocuments(published, course._id, modules).filter((document) => document._type === "lesson");
  const selectedLesson = publishedLessons.find((lesson) => lesson._id === selectedLessonId) ?? publishedLessons[0];
  const selectedComplete = Boolean(selectedLesson && completed.has(selectedLesson._id));
  const completedCount = publishedLessons.filter((lesson) => completed.has(lesson._id)).length;
  const progressPercent = publishedLessons.length ? Math.round(completedCount / publishedLessons.length * 100) : 0;

  useEffect(() => {
    function selectFromHash() {
      const hash = window.location.hash;
      if (hash === previewHash.admin) setMode("admin");
      if (hash === previewHash.student) setMode("student");
    }

    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  function selectMode(nextMode: PreviewMode) {
    setMode(nextMode);
    const hash = window.location.hash;
    const nextHash = previewHash[nextMode];
    if (hash !== nextHash && (hash === previewHash.student || hash === previewHash.admin)) {
      window.history.replaceState(window.history.state, "", nextHash);
    }
  }

  function updateDraft(document: PreviewDocument) {
    setDocuments((state) => ({
      ...state,
      drafts: { ...state.drafts, [document._id]: document },
    }));
  }

  function finishDraft(id: string, document?: PreviewDocument) {
    setDocuments((state) => {
      const remaining = { ...state.drafts };
      delete remaining[id];
      if (!document) return { ...state, drafts: remaining };

      const unpublished = { ...state.unpublished };
      delete unpublished[id];
      return { drafts: remaining, unpublished, published: { ...state.published, [id]: document } };
    });
  }

  function unpublish(id: string) {
    setDocuments((state) => {
      const document = state.published[id];
      if (!document) return state;
      const published = { ...state.published };
      delete published[id];
      return { ...state, published, unpublished: { ...state.unpublished, [id]: document } };
    });
  }

  return (
    <div id="admin-preview">
      <div className={styles.frame}>
        <div className={styles.modeSwitch} role="group" aria-label="Course preview mode">
          <button type="button" className={styles.modeButton} aria-pressed={mode === "student"} onClick={() => selectMode("student")}>
            <GraduationCap size={15} aria-hidden="true" />
            Student
          </button>
          <button type="button" className={styles.modeButton} aria-pressed={mode === "admin"} onClick={() => selectMode("admin")}>
            <ShieldCheck size={14} aria-hidden="true" />
            Admin
          </button>
        </div>
        <div className={styles.panes}>
          <div className={styles.pane} hidden={mode !== "admin"} role="region" aria-label="Admin demo">
            <PreviewAdminWorkspace
              courseId={course._id}
              modules={modules}
              published={published}
              drafts={drafts}
              unpublished={unpublished}
              onUpdate={updateDraft}
              onPublish={(document) => finishDraft(document._id, document)}
              onDiscard={(id) => finishDraft(id)}
              onUnpublish={unpublish}
            />
          </div>
          <div className={styles.pane} hidden={mode !== "student"} role="region" aria-label="Student demo">
            {publishedCourse ? (
              <>
                <div className={styles.studentToolbar}>
                  <span className={styles.studentWorkspace}><GraduationCap size={16} aria-hidden="true" /> Student workspace</span>
                  <details className={styles.courseDetails}>
                    <summary>Course details <ChevronDown size={13} aria-hidden="true" /></summary>
                    <div className={styles.courseDetailsPanel}>
                      <strong>{publishedCourse.title}</strong>
                      <p>{publishedCourse.description || "No course description yet."}</p>
                      <p>{publishedCourse.price ? `$${publishedCourse.price.toFixed(2)} USD` : "Free enrollment"}</p>
                    </div>
                  </details>
                  <a className={styles.openCourse} href={courseHref} target="_blank" rel="noreferrer">
                    Open course <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
                <div className={styles.workspace} data-sidebar-open={sidebarOpen}>
                  <aside className={styles.sidebar} aria-label="Course sidebar">
                    <div className={styles.sidebarHeader}>
                      {sidebarOpen && (
                        <a href="#courses" className={styles.libraryLink}>
                          <ArrowLeft size={17} aria-hidden="true" /> Course library
                        </a>
                      )}
                      <div className={styles.sidebarTools}>
                        {sidebarOpen && <ModeToggle className={styles.sidebarThemeToggle} />}
                        <button
                          type="button"
                          className={styles.sidebarToggle}
                          aria-label={sidebarOpen ? "Collapse course sidebar" : "Expand course sidebar"}
                          aria-expanded={sidebarOpen}
                          aria-controls={sidebarId}
                          onClick={() => setSidebarOpen((open) => !open)}
                        >
                          {sidebarOpen ? <PanelLeftClose size={16} aria-hidden="true" /> : <PanelLeftOpen size={16} aria-hidden="true" />}
                        </button>
                      </div>
                    </div>
                    <div id={sidebarId} hidden={!sidebarOpen}>
                      <div className={styles.courseSummary}>
                        <h2>{publishedCourse.title}</h2>
                        <div className={styles.progressInfo}>
                          <div className={styles.progressLabels}>
                            <span>Course progress</span>
                            <strong>{progressPercent}%</strong>
                          </div>
                          <progress value={completedCount} max={Math.max(1, publishedLessons.length)} aria-label="Preview course progress" />
                        </div>
                      </div>
                      {modules.length ? (
                        <ol className={styles.moduleList} aria-label="Course outline">
                          {modules.map((module, moduleIndex) => {
                            const moduleLessons = publishedLessons.filter((lesson) => lesson.moduleId === module.id);
                            return (
                              <li key={module.id}>
                                <details className={styles.module} open>
                                  <summary className={styles.moduleTitle}>
                                    <span className={styles.lessonNumber} aria-hidden="true">{String(moduleIndex + 1).padStart(2, "0")}</span>
                                    <span>
                                      <strong>{module.title}</strong>
                                      <small>{countLabel(moduleLessons.length, "lesson")}</small>
                                    </span>
                                    <ChevronDown size={17} aria-hidden="true" />
                                  </summary>
                                  <ol className={styles.lessonList}>
                                    {moduleLessons.map((lesson, lessonIndex) => {
                                      const isCompleted = completed.has(lesson._id);
                                      const StatusIcon = isCompleted ? CircleCheck : Circle;

                                      return (
                                        <li key={lesson._id}>
                                          <button
                                            type="button"
                                            className={styles.lessonButton}
                                            aria-current={lesson._id === selectedLesson?._id ? true : undefined}
                                            data-completed={isCompleted}
                                            onClick={() => setSelectedLessonId(lesson._id)}
                                          >
                                            <span className={styles.lessonNumber} aria-hidden="true">{String(lessonIndex + 1).padStart(2, "0")}</span>
                                            <StatusIcon size={16} aria-hidden="true" />
                                            <span>{lesson.title}</span>
                                            {isCompleted && <span className="sr-only">Completed</span>}
                                          </button>
                                        </li>
                                      );
                                    })}
                                  </ol>
                                </details>
                              </li>
                            );
                          })}
                        </ol>
                      ) : (
                        <p className={styles.emptyOutline}>No lessons are published for this course yet.</p>
                      )}
                    </div>
                  </aside>
                  <div className={styles.workspaceContent} tabIndex={0} role="region" aria-label="Lesson content">
                    {selectedLesson ? (
                      <article className={styles.detail}>
                        <header className={styles.lessonHeading}>
                          <h2>{selectedLesson.title}</h2>
                          <p className="sr-only" role="status">
                            {selectedComplete ? "Lesson completed" : "Lesson incomplete"}
                          </p>
                          <button
                            type="button"
                            className={styles.completionButton}
                            data-completed={selectedComplete}
                            onClick={() => toggleProgress(selectedLesson._id)}
                          >
                            {selectedComplete ? <CircleCheck size={15} aria-hidden="true" /> : <Circle size={15} aria-hidden="true" />}
                            {selectedComplete ? "Mark as incomplete" : "Mark as complete"}
                          </button>
                        </header>
                        <PreviewLessonMaterial lessonTitle={selectedLesson.sourceTitle} introduction={selectedLesson.description} />
                      </article>
                    ) : <p>No sample lesson is available for this course.</p>}
                  </div>
                </div>
              </>
            ) : (
              <div className={styles.unavailable} role="status">
                <h2>Course unavailable</h2>
                <p>This course is currently unpublished.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
