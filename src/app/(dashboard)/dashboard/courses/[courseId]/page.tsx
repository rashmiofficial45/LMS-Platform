import getCourseById from "@/sanity/lib/courses/getCourseById";
import { redirect } from "next/navigation";

interface CoursePageProps {
    params: Promise<{
        courseId: string;
    }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
    const { courseId } = await params;
    const course = await getCourseById(courseId);

    if (!course) {
        return redirect("/");
    }

    const firstLesson = course.modules?.flatMap((module) => module?.lessons ?? [])
        .find((lesson) => lesson?._id);
    if (firstLesson) {
        return redirect(
            `/dashboard/courses/${courseId}/lessons/${firstLesson._id}`
        );
    }

    return (
        <div className="h-full flex items-center justify-center">
            <div className="text-center">
                <h2 className="text-2xl font-bold">Welcome to {course.title}</h2>
                <p className="text-muted-foreground">
                    This course has no lessons yet. Please check back later.
                </p>
            </div>
        </div>
    );
}