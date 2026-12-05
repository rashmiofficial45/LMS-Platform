"use server";
import baseUrl from "@/lib/baseUrl";
import { learnerIdFor } from "@/lib/learner-identity";
import { getCoursePriceInCents } from "@/lib/course-price";
import stripe from "@/lib/stripe";
import { getStripeCheckoutUrl } from "@/lib/stripe-checkout-url";
import { publishedClient } from "@/sanity/lib/adminClient";
import { urlFor } from "@/sanity/lib/image";
import { createEnrollment } from "@/sanity/lib/student/createEnrollment";
import { createStudentIfNotExists } from "@/sanity/lib/student/createStudentIfNotExists";
import { isStudentEnrolledInCourse } from "@/sanity/lib/student/isEnrolledInCourse";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { defineQuery } from "groq";
import { revalidatePath } from "next/cache";
import type { Course } from "../sanity.types";

const checkoutCourseQuery = defineQuery(`*[_type == "course" && _id == $courseId][0] {
  _id, title, description, image, slug, price
}`);

type CheckoutCourse = Pick<
  Course,
  "_id" | "title" | "description" | "image" | "slug" | "price"
>;

export default async function createStripeCheckout(courseId: string) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Sign in to enroll");
  }

  const course = await publishedClient.fetch<CheckoutCourse | null>(
    checkoutCourseQuery,
    { courseId },
    { cache: "no-store" }
  );
  const priceInCents = getCoursePriceInCents(course?.price);
  if (!course?.slug?.current || priceInCents === null) {
    throw new Error("Course is unavailable for enrollment");
  }

  const clerk = await clerkClient();
  const user = await clerk.users.getUser(userId);
  const { emailAddresses, firstName, lastName, imageUrl } = user;
  const learnerId = learnerIdFor(user);
  const email = emailAddresses[0]?.emailAddress;
  if (!email) {
    throw new Error("User email not found in Clerk");
  }

  const student = await createStudentIfNotExists({
    clerkId: learnerId,
    email,
    firstName: firstName || email,
    lastName: lastName || "",
    imageUrl,
  });

  const courseUrl = `/courses/${course.slug.current}`;
  const accessUrl = `/dashboard/courses/${course._id}`;
  if (await isStudentEnrolledInCourse(student._id, course._id)) {
    return { url: accessUrl };
  }

  if (priceInCents === 0) {
    await createEnrollment({
      studentId: student._id,
      courseId: course._id,
      amount: 0,
      paymentId: "free",
    });
    revalidatePath(courseUrl);
    revalidatePath("/my-courses");
    return { url: accessUrl };
  }

  const { title, description, image } = course;
  if (!title) {
    throw new Error("Incomplete course data");
  }

  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: title,
            ...(description?.trim() && { description }),
            ...(image?.asset?._ref && { images: [urlFor(image).url()] }),
          },
          unit_amount: priceInCents,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${baseUrl}${courseUrl}`,
    cancel_url: `${baseUrl}${courseUrl}?canceled=true`,
    metadata: { courseId: course._id, userId: learnerId },
  });
  return { url: getStripeCheckoutUrl(session) };
}
