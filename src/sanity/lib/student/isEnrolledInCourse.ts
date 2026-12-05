import { defineQuery } from "groq";
import { publishedClient } from "../adminClient";
import { getStudentByClerkId } from "./getStudentByClerkId";

const enrollmentExistsQuery = defineQuery(`defined(
  *[_type == "enrollment" && student._ref == $studentId && course._ref == $courseId][0]._id
)`);

export async function isStudentEnrolledInCourse(
  studentId: string,
  courseId: string
) {
  return publishedClient.fetch<boolean>(
    enrollmentExistsQuery,
    { studentId, courseId },
    { cache: "no-store" }
  );
}

export async function isEnrolledInCourse(clerkId: string, courseId: string) {
  const student = await getStudentByClerkId(clerkId);
  return student ? isStudentEnrolledInCourse(student._id, courseId) : false;
}
