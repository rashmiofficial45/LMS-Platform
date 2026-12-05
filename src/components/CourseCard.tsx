import { urlFor } from "@/sanity/lib/image";
import type { GetCoursesQueryResult } from "../../sanity.types";
import { CourseCardView, type CourseCardData, type EnrollmentLabel } from "./CourseCardView";

type Course = GetCoursesQueryResult[number];
type CourseImage = NonNullable<Course["image"]>;

function imageUrl(image: CourseImage | undefined, width: number, height: number) {
  if (!image?.asset?._ref) return undefined;

  try {
    return urlFor(image).size(width, height).fit("crop").auto("format").quality(74).url();
  } catch {
    return undefined;
  }
}

function coverImage(image: CourseImage | undefined) {
  const src = imageUrl(image, 480, 270);
  if (!src) return undefined;

  const widths = [320, 480, 672, 960, 1200];
  const sources = widths.flatMap((width) => {
    const url = width === 480 ? src : imageUrl(image, width, (width * 9) / 16);
    return url ? [`${url} ${width}w`] : [];
  });

  return { src, srcSet: sources.join(", ") };
}

export function toCourseCardData(course: Course): CourseCardData {
  return {
    title: course.title,
    description: course.description,
    price: course.price,
    category: course.category?.name?.trim() || undefined,
    instructor: course.instructor?.name?.trim() || undefined,
    cover: coverImage(course.image),
    portrait: imageUrl(course.instructor?.photo, 64, 64),
  };
}

export function CourseCard({
  course,
  href,
  idPrefix,
  progress,
  enrollment,
}: {
  course: Course;
  href: string;
  idPrefix: string;
  progress?: number;
  enrollment?: EnrollmentLabel;
}) {
  return (
    <CourseCardView
      course={toCourseCardData(course)}
      href={href}
      idPrefix={idPrefix}
      progress={progress}
      enrollment={enrollment}
      coverSizes="(min-width: 1280px) 394px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, calc(100vw - 32px)"
    />
  );
}
