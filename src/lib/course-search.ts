export type CourseSearchEntry = {
  _id: string;
  title: string;
  slug: string;
  category: string | null;
  description: string | null;
};

export const courseSearchMaxLength = 100;

function words(value: string | null) {
  return value?.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function findCourses(catalog: CourseSearchEntry[], term: string) {
  const query = words(term.trim().slice(0, courseSearchMaxLength));
  if (query.length === 0) return [];

  const phrase = query.join(" ");
  return catalog.flatMap((course) => {
    const title = words(course.title);
    const category = words(course.category);
    const description = words(course.description);
    let score = title.join(" ") === phrase ? 4 * query.length : 0;

    for (const word of query) {
      if (title.some((token) => token.startsWith(word))) score += 4;
      else if (category.some((token) => token.startsWith(word))) score += 2;
      else if (description.some((token) => token.startsWith(word))) score += 1;
      else return [];
    }

    return [{ course, score }];
  }).sort((a, b) => b.score - a.score || a.course.title.localeCompare(b.course.title, "en"))
    .map(({ course }) => course);
}
