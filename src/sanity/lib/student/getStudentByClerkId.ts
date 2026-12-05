import { defineQuery } from "groq";
import { publishedClient } from "../adminClient";

export async function getStudentByClerkId(clerkId: string) {
  const getStudentByClerkIdQuery = defineQuery(`
    *[_type == "student" && clerkId == $clerkId][0]
    `);
  return publishedClient.fetch(
    getStudentByClerkIdQuery,
    { clerkId },
    { cache: "no-store" }
  );
}
