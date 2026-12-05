import { cache } from "react";
import { getLearnerId } from "@/lib/learner-identity";
import { isStudentEnrolledInCourse } from "@/sanity/lib/student/isEnrolledInCourse";
import { getStudentByClerkId } from "@/sanity/lib/student/getStudentByClerkId";
import getCourseById from "@/sanity/lib/courses/getCourseById";

type AuthResult =
  | { isAuthorized: true; studentId: string }
  | { isAuthorized: false; redirect: string };

export const checkCourseAccess = cache(async function checkCourseAccess(
  clerkId: string | null,
  courseId: string
): Promise<AuthResult> {
  if (!clerkId) {
    return {
      isAuthorized: false,
      redirect: "/",
    };
  }

  const student = await getStudentByClerkId(await getLearnerId(clerkId));
  if (!student?._id) {
    return {
      isAuthorized: false,
      redirect: "/",
    };
  }

  const isEnrolled = await isStudentEnrolledInCourse(student._id, courseId);
  if (!isEnrolled) {
    const course = await getCourseById(courseId);
    const slug = course?.slug?.current;
    return {
      isAuthorized: false,
      redirect: slug ? `/courses/${encodeURIComponent(slug)}` : "/my-courses",
    };
  }

  return {
    isAuthorized: true,
    studentId: student._id,
  };
});
