import { auth } from "@clerk/nextjs/server";
import { getLearnerId } from "@/lib/learner-identity";
import { MyCoursesLibrary } from "@/components/MyCoursesLibrary";
import type { EnrollmentLabel } from "@/components/CourseCardView";
import { getCourseProgress } from "@/sanity/lib/lesson/getCourseProgress";
import { getEnrolledCourses } from "@/sanity/lib/student/getEnrolledCourses";

function enrollmentLabel({ paymentId, amount }: { paymentId?: string; amount?: number }): EnrollmentLabel {
  if (paymentId === "free") return "Free enrollment";
  if (typeof amount === "number") return amount > 0 ? "Purchased" : "Free enrollment";
  return /^(cs|pi)_/.test(paymentId ?? "") ? "Purchased" : "Enrolled";
}

export default async function MyCoursesPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn({ returnBackUrl: "/my-courses" });

  const learnerId = await getLearnerId(userId);
  const enrollments = await getEnrolledCourses(learnerId);
  const coursesById = new Map<string, {
    course: NonNullable<(typeof enrollments)[number]["course"]>;
    enrollment: EnrollmentLabel;
  }>();

  for (const record of enrollments) {
    if (!record.course) continue;
    const enrollment = enrollmentLabel(record);
    const previous = coursesById.get(record.course._id);
    if (!previous || enrollment === "Purchased") {
      coursesById.set(record.course._id, { course: record.course, enrollment });
    }
  }

  const courses = await Promise.all([...coursesById.values()].map(async ({ course, enrollment }) => {
    const { courseProgress, nextLessonId } = await getCourseProgress(learnerId, course._id);
    const path = `/dashboard/courses/${encodeURIComponent(course._id)}`;

    return {
      course,
      enrollment,
      progress: courseProgress,
      href: nextLessonId ? `${path}/lessons/${encodeURIComponent(nextLessonId)}` : path,
      idPrefix: `enrolled-course-${course._id}`,
    };
  }));

  return <MyCoursesLibrary courses={courses} />;
}
