import { ArrowRight, LibraryBig } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { CourseCard } from "@/components/CourseCard";
import styles from "./my-courses.module.css";

export function MyCoursesLibrary({ courses }: { courses: Array<ComponentProps<typeof CourseCard>> }) {
  return (
    <section className="mx-auto w-full max-w-[75rem] px-5 py-10 sm:px-8 sm:py-14" aria-labelledby="my-courses-heading">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="my-courses-heading" className="text-4xl font-semibold tracking-tight sm:text-5xl">
            My Courses
          </h1>
          <p className="mt-2 text-foreground/70">Your free enrollments and purchased courses, all in one place.</p>
        </div>
        <Link href="/#courses" prefetch={false} className={styles.browse}>
          Browse courses <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {courses.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" aria-label="Your courses">
          {courses.map((course) => (
            <li className="min-w-0" key={course.idPrefix}>
              <CourseCard {...course} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <LibraryBig size={22} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">No courses yet</h2>
          <p className="mt-1 text-foreground/70">Courses appear here as soon as you enroll.</p>
        </div>
      )}
    </section>
  );
}
