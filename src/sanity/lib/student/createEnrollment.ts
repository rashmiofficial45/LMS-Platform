import { createHash } from "node:crypto";
import type { Enrollment } from "../../../../sanity.types";
import { client, publishedClient } from "../adminClient";

interface CreateEnrollmentParams {
  studentId: string;
  courseId: string;
  paymentId: string;
  amount: number;
}

export async function createEnrollment({
  studentId,
  courseId,
  paymentId,
  amount,
}: CreateEnrollmentParams) {
  const isFreeEnrollment = paymentId === "free";
  if (!isFreeEnrollment) {
    // Earlier payments were stored with Sanity-generated document IDs.
    const existingEnrollment = await publishedClient.fetch<Enrollment | null>(
      '*[_type == "enrollment" && paymentId == $paymentId][0]',
      { paymentId },
      { cache: "no-store" }
    );
    if (existingEnrollment) return existingEnrollment;
  }

  const enrollmentKey = createHash("sha256")
    .update(isFreeEnrollment ? JSON.stringify([studentId, courseId]) : paymentId)
    .digest("hex");
  const enrollmentType = isFreeEnrollment ? "free" : "paid";

  return client.createIfNotExists({
    _id: `${enrollmentType}-enrollment-${enrollmentKey}`,
    _type: "enrollment",
    student: {
      _type: "reference",
      _ref: studentId,
    },
    course: {
      _type: "reference",
      _ref: courseId,
    },
    paymentId,
    amount,
    enrolledAt: new Date().toISOString(),
  }, { visibility: "sync" });
}
