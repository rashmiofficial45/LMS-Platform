import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import getCourseById from "@/sanity/lib/courses/getCourseById";
import { Classroom } from "@/components/dashboard/Classroom";
import { getCompletedLessonIds } from "@/sanity/lib/lesson/getCourseCompletion";
import { checkCourseAccess } from "@/lib/auth";

interface CourseLayoutProps {
    children: React.ReactNode;
    params: Promise<{
        courseId: string;
    }>;
}

export default async function CourseLayout({
    children,
    params,
}: CourseLayoutProps) {
    const { userId } = await auth();
    const { courseId } = await params;

    if (!userId) {
        return redirect("/");
    }

    const authResult = await checkCourseAccess(userId, courseId);
    if (!authResult.isAuthorized) {
        return redirect(authResult.redirect);
    }

    const [course, completedLessonIds] = await Promise.all([
        getCourseById(courseId),
        getCompletedLessonIds(authResult.studentId, courseId),
    ]);

    if (!course) {
        return redirect("/my-courses");
    }

    const outline = {
        _id: course._id,
        title: course.title,
        modules: course.modules?.filter((module) => module != null).map(({ _id, title, lessons }) => ({
            _id,
            title,
            lessons: lessons?.filter((lesson) => lesson != null).map(({ _id, title }) => ({ _id, title })) ?? null,
        })) ?? null,
    };
    return (
        <Classroom key={`${userId}:${courseId}`} course={outline} completedLessonIds={completedLessonIds}>
            {children}
        </Classroom>
    );
}
