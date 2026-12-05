type CourseLesson = { _id: string };

type CourseModule = { lessons?: readonly (CourseLesson | null)[] | null };

export function getCourseLearningProgress(
    modules: readonly (CourseModule | null)[] | null | undefined,
    completedLessonIds: readonly (string | null | undefined)[]
) {
    const lessons = modules?.flatMap((module) => module?.lessons ?? [])
        .filter((lesson) => lesson !== null) ?? [];
    const completedIds = new Set(completedLessonIds);
    const completedCount = lessons.filter(({ _id }) => completedIds.has(_id)).length;

    return {
        courseProgress: lessons.length ? Math.round(completedCount / lessons.length * 100) : 0,
        nextLessonId: lessons.find(({ _id }) => !completedIds.has(_id))?._id,
    };
}
