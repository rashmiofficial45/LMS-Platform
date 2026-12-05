"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import {
    createContext,
    useContext,
    useEffect,
    useId,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { setLessonCompletion } from "@/app/action/CompleteLessonAction";
import { getCourseLearningProgress } from "@/lib/courseProgress";
import { Sidebar, type SidebarProps } from "./Sidebar";
import styles from "./classroom.module.css";

type LessonChange = {
    completed?: boolean;
    status: "saving" | "saved" | "failed";
};

const ClassroomProgressContext = createContext<{
    completedLessons: ReadonlySet<string>;
    lessonChanges: ReadonlyMap<string, LessonChange>;
    toggleLessonCompletion: (lessonId: string) => Promise<void>;
} | null>(null);

export function useClassroomLessonProgress(lessonId: string) {
    const progress = useContext(ClassroomProgressContext);
    if (!progress) throw new Error("Lesson progress requires a classroom");

    const status = progress.lessonChanges.get(lessonId)?.status;
    return {
        completed: progress.completedLessons.has(lessonId),
        pending: status === "saving",
        error: status === "failed",
        toggleCompletion: () => progress.toggleLessonCompletion(lessonId),
    };
}

const desktopQuery = "(min-width: 64rem)";

function subscribeToDesktop(change: () => void) {
    const media = window.matchMedia(desktopQuery);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
}

const getDesktopSnapshot = () => window.matchMedia(desktopQuery).matches;
const getServerSnapshot = () => undefined;

type ClassroomProps = Pick<SidebarProps, "course" | "completedLessonIds"> & { children: ReactNode };

export function Classroom({ children, course, completedLessonIds }: ClassroomProps) {
    const router = useRouter();
    const sidebarId = useId();
    const toggle = useRef<HTMLButtonElement>(null);
    const pendingLessons = useRef(new Set<string>());
    const [lessonChanges, setLessonChanges] = useState(() => new Map<string, LessonChange>());
    const desktop = useSyncExternalStore<boolean | undefined>(
        subscribeToDesktop,
        getDesktopSnapshot,
        getServerSnapshot
    );
    const [expanded, setExpanded] = useState<boolean>();
    const isOpen = expanded ?? desktop;
    const drawerOpen = desktop === false && isOpen === true;
    const toggleLabel = isOpen ? "Hide course sidebar" : "Show course sidebar";

    // Keep confirmed changes visible while Next.js refreshes the server snapshot.
    const completedLessons = new Set(completedLessonIds.filter((id) => id !== null));
    for (const [lessonId, change] of lessonChanges) {
        if (change.completed === true) completedLessons.add(lessonId);
        if (change.completed === false) completedLessons.delete(lessonId);
    }
    const currentCompletedLessonIds = [...completedLessons];
    const { courseProgress } = getCourseLearningProgress(course.modules, currentCompletedLessonIds);

    useEffect(() => {
        const serverCompleted = new Set(completedLessonIds);
        setLessonChanges((previous) => {
            let next: Map<string, LessonChange> | undefined;
            for (const [lessonId, change] of previous) {
                if (change.completed !== serverCompleted.has(lessonId)) continue;

                next ??= new Map(previous);
                if (change.status === "saved") {
                    next.delete(lessonId);
                } else {
                    next.set(lessonId, { status: change.status });
                }
            }
            return next ?? previous;
        });
    }, [completedLessonIds]);

    function updateLesson(lessonId: string, change: LessonChange) {
        setLessonChanges((previous) => {
            const next = new Map(previous);
            next.set(lessonId, { ...previous.get(lessonId), ...change });
            return next;
        });
    }

    async function toggleLessonCompletion(lessonId: string) {
        if (pendingLessons.current.has(lessonId)) return;
        pendingLessons.current.add(lessonId);
        updateLesson(lessonId, { status: "saving" });

        try {
            const result = await setLessonCompletion(course._id, lessonId, !completedLessons.has(lessonId));
            if (!result.success) {
                updateLesson(lessonId, { status: "failed" });
                return;
            }
            updateLesson(lessonId, { status: "saved", completed: result.completed });
        } catch {
            updateLesson(lessonId, { status: "failed" });
            return;
        } finally {
            pendingLessons.current.delete(lessonId);
        }

        router.refresh();
    }

    function closeSidebar() {
        setExpanded(false);
        toggle.current?.focus({ preventScroll: true });
    }

    return (
        <div
            data-classroom=""
            data-expanded={isOpen}
            data-drawer-open={drawerOpen}
            className={styles.classroom}
            onKeyDown={(event) => {
                if (event.key === "Escape" && isOpen && !event.defaultPrevented) {
                    event.preventDefault();
                    closeSidebar();
                }
            }}
        >
            <button
                ref={toggle}
                type="button"
                className={styles.sidebarToggle}
                aria-expanded={isOpen}
                aria-controls={sidebarId}
                aria-label={toggleLabel}
                title={toggleLabel}
                onClick={() => setExpanded(!isOpen)}
            >
                <PanelLeftOpen aria-hidden="true" className={styles.openIcon} />
                <PanelLeftClose aria-hidden="true" className={styles.closeIcon} />
            </button>

            <div
                className={styles.scrim}
                aria-hidden="true"
                onClick={closeSidebar}
            />

            <aside
                id={sidebarId}
                className={styles.sidebar}
                aria-label={course.title || "Course sidebar"}
                inert={isOpen === false}
            >
                <Sidebar
                    course={course}
                    completedLessonIds={currentCompletedLessonIds}
                    progress={courseProgress}
                    onLessonNavigate={drawerOpen ? closeSidebar : undefined}
                />
            </aside>

            <main id="classroom-reader" className={styles.reader} inert={drawerOpen}>
                <ClassroomProgressContext.Provider value={{ completedLessons, lessonChanges, toggleLessonCompletion }}>
                    {children}
                </ClassroomProgressContext.Provider>
            </main>
        </div>
    );
}
