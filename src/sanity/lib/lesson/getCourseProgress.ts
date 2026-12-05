import { defineQuery } from "groq";
import { publishedClient } from "../adminClient";
import { getStudentByClerkId } from "../student/getStudentByClerkId";
import { getCourseLearningProgress } from "@/lib/courseProgress";

export async function getCourseProgress(clerkId: string, courseId: string) {
  // First get the student's Sanity ID
  const student = await getStudentByClerkId(clerkId);

  if (!student?._id) {
    throw new Error("Student not found");
  }

  const progressQuery = defineQuery(`{
    "completedLessons": *[_type == "lessonCompletion" && student._ref == $studentId && course._ref == $courseId] {
      ...,
      "lesson": lesson->{...},
      "module": module->{...}
    },
    "course": *[_type == "course" && _id == $courseId][0] {
      ...,
      "modules": modules[]-> {
        ...,
        "lessons": lessons[]-> {...}
      }
    }
  }`);

  const { completedLessons = [], course } = await publishedClient.fetch(
    progressQuery,
    { studentId: student._id, courseId },
    { cache: "no-store" }
  );

  const { courseProgress, nextLessonId } = getCourseLearningProgress(
    course?.modules,
    completedLessons.map(({ lesson }) => lesson?._id)
  );

  return {
    completedLessons,
    courseProgress,
    nextLessonId,
  };
}
