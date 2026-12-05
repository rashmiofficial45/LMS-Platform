type PreviewLesson = { id: string; title: string };
export type PreviewModule = { id: string; title: string; lessons: PreviewLesson[] };

export type PreviewCourse = {
  _id: string;
  _type: "course";
  title: string;
  description: string;
  price: number | "";
  slug: { current: string };
};

type PreviewLessonDocument = {
  _id: string;
  _type: "lesson";
  title: string;
  description: string;
  moduleId: string;
  sourceTitle?: string;
};

export type PreviewDocument = PreviewCourse | PreviewLessonDocument;
export type PreviewDocuments = Record<string, PreviewDocument>;

export function orderPreviewDocuments(documents: PreviewDocuments, courseId: string, modules: PreviewModule[]) {
  const order = new Map([courseId, ...modules.flatMap((module) => module.lessons.map(({ id }) => id))]
    .map((id, index) => [id, index]));
  return Object.values(documents).sort((a, b) =>
    (order.get(a._id) ?? order.size) - (order.get(b._id) ?? order.size));
}

export const sampleQuery = '*[_type == "course"]{title, price, slug}';
