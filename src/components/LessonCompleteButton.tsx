"use client";

import { Circle, CircleCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useClassroomLessonProgress } from "./dashboard/Classroom";
import styles from "./dashboard/lesson-reader.module.css";

export function LessonCompleteButton({ lessonId }: { lessonId: string }) {
    const { completed: isCompleted, pending, error, toggleCompletion } = useClassroomLessonProgress(lessonId);
    const Icon = pending ? Loader2 : isCompleted ? CircleCheck : Circle;

    return (
        <footer className={styles.completion} data-completed={isCompleted}>
            <div className={styles.completionInner}>
                <p className="text-sm" role="status">
                    {error ? "Progress couldn’t be saved. Please try again." : isCompleted ? "Lesson completed" : "Lesson incomplete"}
                </p>
                <button
                    type="button"
                    className={styles.completeAction}
                    onClick={toggleCompletion}
                    disabled={pending}
                    aria-busy={pending}
                >
                    <Icon aria-hidden="true" className={cn("size-4 shrink-0", pending && "motion-safe:animate-spin")} />
                    {pending ? "Saving progress…" : isCompleted ? "Mark as incomplete" : "Mark as complete"}
                </button>
            </div>
        </footer>
    );
}
