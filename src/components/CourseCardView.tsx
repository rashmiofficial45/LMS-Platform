"use client";

import { formatCoursePrice, getCoursePriceInCents } from "@/lib/course-price";
import { ArrowUpRight, BookOpen } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { Progress } from "@/components/ui/progress";
import styles from "./course-card.module.css";

export type EnrollmentLabel = "Purchased" | "Free enrollment" | "Enrolled";

export interface CourseCardData {
  title?: string;
  description?: string;
  price?: number;
  category?: string;
  instructor?: string;
  portrait?: string;
  cover?: { src: string; srcSet: string };
}

function useImageFailure(src?: string) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const inspectImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
  }, [src]);

  return {
    failed: src !== undefined && failedSrc === src,
    ref: inspectImage,
    onError: () => setFailedSrc(src),
  };
}

export function CourseCardView({
  course,
  href,
  idPrefix,
  progress,
  enrollment,
  coverSizes,
}: {
  course: CourseCardData;
  href: string;
  idPrefix: string;
  progress?: number;
  enrollment?: EnrollmentLabel;
  coverSizes: string;
}) {
  const titleId = `${idPrefix}-title`;
  const instructorId = `${idPrefix}-instructor`;
  const accessId = `${idPrefix}-${enrollment ? "status" : "price"}`;
  const { cover, portrait, instructor, price } = course;
  const { failed: failedCover, ...coverHandlers } = useImageFailure(cover?.src);
  const { failed: failedPortrait, ...portraitHandlers } = useImageFailure(portrait);
  const showCover = !!cover && !failedCover;
  const showPortrait = !!portrait && !failedPortrait;
  const priceInCents = getCoursePriceInCents(price);
  const formattedPrice = priceInCents === null ? undefined : formatCoursePrice(priceInCents);

  const accessLabel = enrollment ?? formattedPrice;
  const descriptionIds = [
    instructor && instructorId,
    accessLabel && accessId,
  ].filter(Boolean).join(" ");

  return (
    <Link
      className={styles.card}
      data-library-card={enrollment ? "" : undefined}
      href={href}
      prefetch={false}
      aria-labelledby={titleId}
      aria-describedby={descriptionIds || undefined}
    >
      <div className={styles.media}>
        {showCover ? (
          /* eslint-disable-next-line @next/next/no-img-element -- Sanity supplies the cropped responsive sources. */
          <img
            className={styles.cover}
            src={cover.src}
            srcSet={cover.srcSet}
            sizes={coverSizes}
            alt=""
            loading="lazy"
            decoding="async"
            {...coverHandlers}
          />
        ) : (
          <BookOpen size={30} aria-hidden="true" />
        )}
      </div>
      <div className={styles.content}>
        {(course.category || accessLabel) && (
          <div className={styles.meta}>
            {course.category && <p className={styles.category}>{course.category}</p>}
            {accessLabel && (
              <span className={styles.price} id={accessId} data-enrolled={enrollment ? true : undefined}>
                {!enrollment && <span className="sr-only">Course fee </span>}
                {accessLabel}
              </span>
            )}
          </div>
        )}
        <h3 className={styles.title} id={titleId}>{course.title || "Untitled course"}</h3>
        {(enrollment || course.description) && (
          <p className={styles.description} aria-hidden={!course.description || undefined}>{course.description}</p>
        )}
        {typeof progress === "number" && (
          <div className={styles.progress}>
            <div>
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} aria-label="Course progress" />
          </div>
        )}
        <div className={styles.footer}>
          {instructor && (
            <span className={styles.instructor}>
              <span className={styles.avatar} aria-hidden="true">
                {showPortrait ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- The Sanity URL is already sized for the avatar. */
                  <img
                    src={portrait}
                    width={24}
                    height={24}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    {...portraitHandlers}
                  />
                ) : instructor.slice(0, 1).toUpperCase()}
              </span>
              <span className={styles.instructorName} id={instructorId}>{instructor}</span>
            </span>
          )}
          {enrollment ? (
            <span className={styles.openCourse} aria-hidden="true">
              Open course <ArrowUpRight size={16} />
            </span>
          ) : (
            <span className={styles.arrow} aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
