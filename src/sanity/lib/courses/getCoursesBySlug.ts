import { sanityFetch } from "../live";
import { defineQuery } from "groq";

async function getCourseBySlug(slug: string) {
  const getCourseBySlugQuery =
    defineQuery(`*[_type == "course" && slug.current == $slug][0] {
      ...,
      "category": category->{name},
      "instructor": instructor->{name, bio, photo},
      "modules": modules[]-> {
        _id, title,
        "lessons": lessons[]->{_id, title}
      }
    }`);

  const course = await sanityFetch({
    query: getCourseBySlugQuery,
    params: { slug },
  });

  return course.data;
}

export default getCourseBySlug;
