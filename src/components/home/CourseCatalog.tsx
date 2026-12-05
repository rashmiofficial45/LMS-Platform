import { toCourseCardData } from "@/components/CourseCard";
import type { GetCoursesQueryResult } from "../../../sanity.types";
import { CourseCatalogBrowser } from "./CourseCatalogBrowser";
import { SelectionHeading } from "./SelectionHeading";
import styles from "./course-catalog.module.css";

const featuredCourses = new Map([
  ["responsive-html-and-css", 0],
  ["python-for-cleaning-csv-files", 1],
  ["ux-research-for-small-teams", 2],
]);

export function CourseCatalog({ courses }: { courses: GetCoursesQueryResult }) {
  const entries = [...courses]
    .sort((left, right) => {
      const featuredRank = (slug: string | null) =>
        featuredCourses.get(slug ?? "") ?? featuredCourses.size;
      return featuredRank(left.slug) - featuredRank(right.slug) ||
        right._createdAt.localeCompare(left._createdAt) ||
        (left.title ?? "").localeCompare(right.title ?? "");
    })
    .flatMap((course) => {
      if (!course.slug) return [];
      return [{
        id: course._id,
        href: `/courses/${encodeURIComponent(course.slug)}`,
        ...toCourseCardData(course),
      }];
    });

  return (
    <section className={styles.catalog} id="courses" aria-labelledby="catalog-title">
      <div className={styles.container}>
        <div className={styles.heading}>
          <SelectionHeading id="catalog-title" text="Course catalog" />
          <p>Browse free and paid courses by topic.</p>
        </div>
        {entries.length > 0 ? (
          <CourseCatalogBrowser entries={entries} />
        ) : (
          <p className={styles.empty}>Published courses will appear here.</p>
        )}
      </div>
    </section>
  );
}
