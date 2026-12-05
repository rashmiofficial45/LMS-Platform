import { ArrowUpRight } from "lucide-react";

import getCourseBySlug from "@/sanity/lib/courses/getCoursesBySlug";
import { CoursePreviewWorkspace } from "./CoursePreviewWorkspace";
import styles from "./course-preview.module.css";

const sampleSlug = "responsive-html-and-css";

export function CoursePreviewFallback() {
  return (
    <section className={styles.section} aria-label="Sample course">
      <div className={`${styles.panes} ${styles.loadingFrame}`}>
        <p role="status">Loading the sample course…</p>
      </div>
    </section>
  );
}

export async function CoursePreview() {
  const course = await getCourseBySlug(sampleSlug).catch(() => null);

  if (!course) {
    return (
      <section className={styles.section} aria-label="Course preview">
        <div className={`${styles.panes} ${styles.loadingFrame}`}>
          <div className={styles.fallback}>
            <p>The sample course is currently unavailable.</p>
            <a href="#courses" className={styles.courseLink}>
              Browse courses <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  const modules = (course.modules ?? []).flatMap((module) => module?.title ? [{
    id: module._id,
    title: module.title,
    lessons: (module.lessons ?? []).flatMap((lesson) => lesson?.title ? [{
      id: lesson._id,
      title: lesson.title,
    }] : []),
  }] : []);

  return (
    <section className={styles.section} aria-label="Explore a sample course">
      <CoursePreviewWorkspace
        courseHref={`/courses/${sampleSlug}`}
        course={{
          _id: course._id,
          _type: "course",
          title: course.title ?? "Responsive HTML and CSS",
          description: course.description ?? "",
          price: course.price ?? 0,
          slug: { current: sampleSlug },
        }}
        modules={modules}
      />
    </section>
  );
}
