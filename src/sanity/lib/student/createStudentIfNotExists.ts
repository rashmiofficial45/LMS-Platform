import { createHash } from "node:crypto";
import { client } from "../adminClient";
import { getStudentByClerkId } from "./getStudentByClerkId";

interface CreateStudentProps {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
}

export async function createStudentIfNotExists({
  clerkId,
  email,
  firstName,
  lastName,
  imageUrl,
}: CreateStudentProps) {
  const existingStudent = await getStudentByClerkId(clerkId);
  if (existingStudent) {
    return existingStudent;
  }

  const studentKey = createHash("sha256").update(clerkId).digest("hex");
  return client.createIfNotExists(
    {
      _id: `student-${studentKey}`,
      _type: "student",
      clerkId,
      email,
      firstName,
      lastName,
      imageUrl,
    },
    { visibility: "sync" }
  );
}
