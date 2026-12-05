import { checkCourseAccess } from "@/lib/auth";
import getCourseById from "@/sanity/lib/courses/getCourseById";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getLessonById } from "@/sanity/lib/lesson/getLessonById";
import { LessonCompleteButton } from "@/components/LessonCompleteButton";
import { LessonContent } from "@/components/LessonContent";

interface LessonPageProps {
  params: Promise<{
    courseId: string;
    lessonId: string;
  }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { userId } = await auth();
  if (!userId) {
    return redirect("/");
  }
  const { courseId, lessonId } = await params;

  const access = await checkCourseAccess(userId, courseId);
  if (!access.isAuthorized) return redirect(access.redirect);

  const course = await getCourseById(courseId);
  const hasLesson = course?.modules?.some((module) =>
    module?.lessons?.some((lesson) => lesson?._id === lessonId)
  );
  if (!hasLesson) return redirect(`/dashboard/courses/${courseId}`);

  const lesson = await getLessonById(lessonId);
  if (!lesson) return redirect(`/dashboard/courses/${courseId}`);

  return (
    <>
      <article className="mx-auto w-full max-w-4xl px-4 pb-12 break-words">
        <h1 className="mb-4 text-2xl font-bold">{lesson.title}</h1>
        {lesson.description && (
          <p className="mb-8 text-muted-foreground">{lesson.description}</p>
        )}
        <div className="space-y-8">
          <LessonContent lesson={lesson} />
        </div>
      </article>

      <LessonCompleteButton lessonId={lesson._id} />
    </>
  );
}
