import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStudentByClerkId } from "@/sanity/lib/student/getStudentByClerkId";
import { createEnrollment } from "@/sanity/lib/student/createEnrollment";
import stripe from "@/lib/stripe";

// Ensure this route runs on the Node.js runtime (required for Stripe SDK)
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return new NextResponse("No signature found", { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch {
      console.error("Stripe webhook signature verification failed");
      return new NextResponse("Invalid webhook signature", { status: 400 });
    }

    if (
      event.type !== "checkout.session.completed" &&
      event.type !== "checkout.session.async_payment_succeeded"
    ) {
      return new NextResponse(null, { status: 200 });
    }

    const session = event.data.object;
    if (session.payment_status !== "paid") {
      return new NextResponse(null, { status: 200 });
    }

    const courseId = session.metadata?.courseId;
    const userId = session.metadata?.userId;
    if (!courseId || !userId) {
      return new NextResponse("Missing metadata", { status: 404 });
    }

    if (typeof session.amount_total !== "number") {
      return new NextResponse("Missing payment amount", { status: 400 });
    }

    const student = await getStudentByClerkId(userId);
    if (!student) {
      return new NextResponse("Student not found", { status: 400 });
    }

    await createEnrollment({
      studentId: student._id,
      courseId,
      paymentId: session.id,
      amount: session.amount_total / 100,
    });
    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("Stripe enrollment webhook failed", error instanceof Error ? error.name : "UnknownError");
    return new NextResponse("Webhook handler failed", { status: 500 });
  }
}
