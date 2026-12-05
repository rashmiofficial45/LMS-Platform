import { defineQuery } from "groq";
import { publishedClient } from "../adminClient";

export async function getEnrolledCourses(clerkId: string) {
  const getEnrolledCoursesQuery =
    defineQuery(`*[_type == "student" && clerkId == $clerkId][0] {
    "enrolledCourses": *[_type == "enrollment" && student._ref == ^._id] {
      ...,
      "course": course-> {
        ...,
        "slug": slug.current,
        "category": category->{...},
        "instructor": instructor->{...}
      }
    }
  }`);

  const result = await publishedClient.fetch(
    getEnrolledCoursesQuery,
    { clerkId },
    { cache: "no-store" }
  );

  return result?.enrolledCourses ?? [];
}
