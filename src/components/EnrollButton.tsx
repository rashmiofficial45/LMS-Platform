"use client";

import { useUser } from "@clerk/nextjs";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import createStripeCheckout from "../../action/createStripeCheckout";

function EnrollButton({
    courseId,
    isEnrolled,
}: {
    courseId: string;
    isEnrolled: boolean;
}) {
    const { user, isLoaded: isUserLoaded } = useUser();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [enrollmentError, setEnrollmentError] = useState("");

    const handleEnroll = () => {
        setEnrollmentError("");
        startTransition(async () => {
            try {
                const { url } = await createStripeCheckout(courseId);
                if (!url) throw new Error("Missing enrollment URL");
                if (url.startsWith("/")) {
                    router.push(url);
                } else {
                    window.location.assign(url);
                }
            } catch {
                setEnrollmentError("Enrollment failed. Please try again.");
            }
        });
    };

    // Show loading state while checking user is loading
    if (!isUserLoaded) {
        return (
            <div className="flex h-12 w-full items-center justify-center rounded-lg border border-border bg-background">
                <div className="size-5 animate-spin rounded-full border-2 border-border border-t-foreground" />
            </div>
        );
    }

    // Show enrolled state with link to course
    if (isEnrolled) {
        return (
            <Link
                prefetch={false}
                href={`/dashboard/courses/${courseId}`}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
                <span>Access Course</span>
                <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </Link>
        );
    }

    // Show enroll button only when we're sure user is not enrolled
    return (
        <div>
            <button
                type="button"
                className={`w-full rounded-lg px-6 py-3 font-medium transition-all duration-300 ease-in-out h-12
                    ${isPending || !user?.id
                        ? "cursor-not-allowed border border-border bg-background text-foreground"
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                }
                `}
                disabled={!user?.id || isPending}
                aria-busy={isPending}
                onClick={handleEnroll}
            >
                {isPending ? "Enrolling…" : user?.id ? "Enroll Now" : "Sign in to Enroll"}
            </button>
            {enrollmentError && (
                <p role="alert" className="mt-2 text-sm text-foreground">{enrollmentError}</p>
            )}
        </div>
    );
}

export default EnrollButton;
