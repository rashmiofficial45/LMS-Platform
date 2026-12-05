"use server";

import { createHash } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { checkCourseAccess } from "@/lib/auth";
import getCourseById from "@/sanity/lib/courses/getCourseById";
import { client } from "@/sanity/lib/adminClient";

const completionClient = client.withConfig({ useCdn: false });
const completionFilter = `*[_type == "lessonCompletion"
    && student._ref == $studentId && course._ref == $courseId && lesson._ref == $lessonId]`;

export async function setLessonCompletion(courseId: string, lessonId: string, completed: boolean) {
    if (typeof courseId !== "string" || typeof lessonId !== "string" || typeof completed !== "boolean") {
        return { success: false as const };
    }

    const { userId } = await auth();
    const access = await checkCourseAccess(userId, courseId);
    if (!access.isAuthorized) return { success: false as const };

    const course = await getCourseById(courseId);
    const courseModule = course?.modules?.find((module) =>
        module?.lessons?.some((lesson) => lesson?._id === lessonId)
    );
    if (!courseModule) return { success: false as const };

    const studentId = access.studentId;
    const params = { studentId, courseId, lessonId };
    try {
        if (completed) {
            const existing = await completionClient.fetch<string | null>(
                `${completionFilter}[0]._id`,
                params,
                { cache: "no-store" }
            );
            if (!existing) {
                const id = createHash("sha256").update(JSON.stringify([studentId, courseId, lessonId])).digest("hex");
                await completionClient.createIfNotExists({
                    _id: `lessonCompletion-${id}`,
                    _type: "lessonCompletion",
                    student: { _type: "reference", _ref: studentId },
                    course: { _type: "reference", _ref: courseId },
                    module: { _type: "reference", _ref: courseModule._id },
                    lesson: { _type: "reference", _ref: lessonId },
                    completedAt: new Date().toISOString(),
                }, { visibility: "sync" });
            }
        } else {
            await completionClient.delete({ query: completionFilter, params }, { visibility: "sync" });
        }
    } catch (error) {
        console.error("Could not save lesson completion", error instanceof Error ? error.name : "UnknownError");
        return { success: false as const };
    }

    return { success: true as const, completed };
}
