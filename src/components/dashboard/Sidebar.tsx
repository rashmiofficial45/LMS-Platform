"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { ArrowLeft, CircleCheck, CirclePlay } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ModeToggle } from "../DarkModeToggle";
import { CourseProgress } from "../CourseProgress";
import styles from "./classroom.module.css";

interface OutlineEntry {
    _id: string;
    title?: string;
}

export interface SidebarProps {
    course: OutlineEntry & {
        modules: Array<OutlineEntry & { lessons: OutlineEntry[] | null }> | null;
    };
    completedLessonIds: Array<string | null>;
    progress: number;
}

export function Sidebar({
    course,
    completedLessonIds,
    progress,
    onLessonNavigate,
}: SidebarProps & { onLessonNavigate?: () => void }) {
    const pathname = usePathname();
    const lessonBase = `/dashboard/courses/${course._id}/lessons/`;
    const currentModuleId = course.modules?.find((module) =>
        module.lessons?.some((lesson) => pathname === lessonBase + lesson._id)
    )?._id;
    const [openModules, setOpenModules] = useState<string[]>(currentModuleId ? [currentModuleId] : []);

    useEffect(() => {
        if (!currentModuleId) return;
        setOpenModules((previous) =>
            previous.includes(currentModuleId) ? previous : [...previous, currentModuleId]
        );
    }, [currentModuleId, pathname]);

    const completedLessons = new Set(completedLessonIds);

    return (
        <>
            <div className={styles.sidebarToolbar}>
                <Link href="/my-courses" className={styles.libraryLink}>
                    <ArrowLeft size={17} aria-hidden="true" />
                    My Courses
                </Link>
                <ModeToggle className={styles.themeToggle} />
            </div>
            <div className={styles.sidebarScroll}>
                <div className={styles.courseInfo}>
                    <h2 className={styles.courseTitle}>{course.title}</h2>
                    <CourseProgress
                        progress={progress}
                        label="Course progress"
                        className={styles.courseProgress}
                    />
                </div>
                {Boolean(course.modules?.length) && (
                    <nav aria-label="Course outline">
                        <Accordion
                            type="multiple"
                            value={openModules}
                            onValueChange={setOpenModules}
                            className={styles.modules}
                        >
                            {course.modules?.map((module, moduleIndex) => {
                                const lessonCount = module.lessons?.length ?? 0;

                                return (
                                    <AccordionItem key={module._id} value={module._id} className={styles.module}>
                                        <AccordionTrigger className={styles.moduleToggle}>
                                            <span className={styles.moduleIndex} aria-hidden="true">
                                                {String(moduleIndex + 1).padStart(2, "0")}
                                            </span>
                                            <span className={styles.moduleLabel}>
                                                <span>{module.title || "Untitled module"}</span>
                                                <small>{lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}</small>
                                            </span>
                                        </AccordionTrigger>
                                        <AccordionContent className={styles.lessonList}>
                                            {module.lessons?.map((lesson) => {
                                                const href = lessonBase + lesson._id;
                                                const completed = completedLessons.has(lesson._id);
                                                const Icon = completed ? CircleCheck : CirclePlay;

                                                return (
                                                    <Link
                                                        key={lesson._id}
                                                        href={href}
                                                        prefetch={false}
                                                        onNavigate={onLessonNavigate}
                                                        aria-current={pathname === href ? "page" : undefined}
                                                        className={styles.lessonLink}
                                                        data-completed={completed}
                                                    >
                                                        <Icon size={18} aria-hidden="true" />
                                                        <span>{lesson.title || "Untitled lesson"}</span>
                                                        {completed && <span className="sr-only"> (Completed)</span>}
                                                    </Link>
                                                );
                                            })}
                                        </AccordionContent>
                                    </AccordionItem>
                                );
                            })}
                        </Accordion>
                    </nav>
                )}
            </div>
        </>
    );
}
