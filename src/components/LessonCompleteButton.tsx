"use client";

import { Circle, CircleCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { setLessonCompletion } from "@/app/action/CompleteLessonAction";
import styles from "./dashboard/lesson-reader.module.css";

interface LessonCompleteButtonProps {
    courseId: string;
    lessonId: string;
    completed: boolean;
}

export function LessonCompleteButton({ courseId, lessonId, completed }: LessonCompleteButtonProps) {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const [saved, setSaved] = useState<boolean>();
    const [error, setError] = useState(false);
    const isCompleted = saved ?? completed;
    const Icon = pending ? Loader2 : isCompleted ? CircleCheck : Circle;

    async function toggleCompletion() {
        setPending(true);
        setError(false);
        try {
            const result = await setLessonCompletion(courseId, lessonId, !isCompleted);
            if (result.success) {
                setSaved(result.completed);
                router.refresh();
            } else {
                setError(true);
            }
        } catch {
            setError(true);
        } finally {
            setPending(false);
        }
    }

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
