"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CourseCardView, type CourseCardData } from "@/components/CourseCardView";
import styles from "./course-catalog.module.css";

const pageSize = 6;
const coverSizes = [
  "(min-width: 1264px) 369px",
  "(min-width: 960px) calc((100vw - 158px) / 3)",
  "(min-width: 780px) calc((100vw - 120px) / 2)",
  "(min-width: 640px) calc((100vw - 100px) / 2)",
  "(min-width: 426px) calc(100vw - 62px)",
  "calc(100vw - 54px)",
].join(", ");

export function CourseCatalogBrowser({
  entries,
}: {
  entries: Array<CourseCardData & { id: string; href: string }>;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [limit, setLimit] = useState(pageSize);
  const list = useRef<HTMLUListElement>(null);
  const pendingFocusIndex = useRef<number>(-1);

  const categories = new Map<string, string>();
  for (const entry of entries) {
    if (entry.category) categories.set(entry.category.toLowerCase(), entry.category);
  }
  const categoryOptions = [...categories].sort(([, a], [, b]) => a.localeCompare(b));
  const activeCategory = selectedCategory && categories.has(selectedCategory) ? selectedCategory : undefined;
  const match = activeCategory
    ? entries.filter((entry) => entry.category?.toLowerCase() === activeCategory)
    : entries;
  const visibleCourses = match.slice(0, limit);

  useEffect(() => {
    if (pendingFocusIndex.current < 0) return;
    const newCard = list.current?.children[pendingFocusIndex.current];
    newCard?.querySelector("a")?.focus();
    pendingFocusIndex.current = -1;
  }, [limit]);

  const selectCategory = (category?: string) => {
    setSelectedCategory(category);
    setLimit(pageSize);
  };

  return (
    <>
      {categoryOptions.length > 1 && (
        <div className={styles.filters} role="group" aria-label="Filter courses by topic">
          <button
            className={styles.filter}
            type="button"
            aria-pressed={!activeCategory}
            aria-controls="course-results"
            onClick={() => selectCategory()}
          >
            All courses
          </button>
          {categoryOptions.map(([key, label]) => (
            <button
              className={styles.filter}
              key={key}
              type="button"
              aria-pressed={activeCategory === key}
              aria-controls="course-results"
              onClick={() => selectCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <ul role="list" className={styles.grid} ref={list} id="course-results">
        {visibleCourses.map((course) => (
          <li key={course.id} className={styles.item}>
            <CourseCardView course={course} href={course.href} idPrefix={`catalog-course-${course.id}`} coverSizes={coverSizes} />
          </li>
        ))}
      </ul>

      <div className={styles.pagination}>
        <p className={styles.total} role="status">
          Showing {visibleCourses.length} of {match.length} {match.length === 1 ? "course" : "courses"}
        </p>
        {visibleCourses.length < match.length && (
          <button
            className={styles.more}
            type="button"
            aria-controls="course-results"
            onClick={() => {
              pendingFocusIndex.current = visibleCourses.length;
              setLimit(limit + pageSize);
            }}
          >
            Show more courses <ArrowDown size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
}
