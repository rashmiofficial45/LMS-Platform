import { courseSearchMaxLength, findCourses } from "@/lib/course-search";
import { getCourseSearchIndex } from "@/sanity/lib/courses/searchCourses";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function SearchPage({ searchParams }: {
    searchParams: Promise<{ term?: string | string[] }>;
}) {
    const rawTerm = (await searchParams).term;
    if (typeof rawTerm !== "string" || !rawTerm.trim()) redirect("/");

    const term = rawTerm.trim().slice(0, courseSearchMaxLength);
    const courses = findCourses(await getCourseSearchIndex(), term);
    return (
        <section className="container mx-auto space-y-4 px-4 py-10">
            <h1 className="text-2xl font-bold">Search results</h1>
            {courses.length ? (
                <ul className="space-y-2">
                    {courses.map((course) => (
                        <li key={course._id}>
                            <Link className="underline" href={`/courses/${encodeURIComponent(course.slug)}`}>{course.title}</Link>
                        </li>
                    ))}
                </ul>
            ) : <p>No courses found for “{term}”.</p>}
        </section>
    );
}
