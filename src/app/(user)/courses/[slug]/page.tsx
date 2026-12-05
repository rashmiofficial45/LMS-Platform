import EnrollButton from '@/components/EnrollButton';
import { getLearnerId } from '@/lib/learner-identity';
import { formatCoursePrice, getCoursePriceInCents } from '@/lib/course-price';
import getCourseBySlug from '@/sanity/lib/courses/getCoursesBySlug';
import { urlFor } from '@/sanity/lib/image';
import { isEnrolledInCourse } from '@/sanity/lib/student/isEnrolledInCourse';
import { auth } from '@clerk/nextjs/server';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { SanityImage } from '@/components/SanityImage';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import CourseLoading from './CourseLoading';

interface CoursePageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
    const { slug } = await params;
    const course = await getCourseBySlug(slug);

    // Resolve the slug before showing a loading fallback so missing courses return HTTP 404.
    if (!course) notFound();

    return (
        <Suspense fallback={<CourseLoading />}>
            <CourseDetails course={course} />
        </Suspense>
    );
}

type Course = NonNullable<Awaited<ReturnType<typeof getCourseBySlug>>>;

async function CourseDetails({ course }: { course: Course }) {
    const { userId } = await auth();
    const isEnrolled = userId ? await isEnrolledInCourse(await getLearnerId(userId), course._id) : false;
    const priceInCents = getCoursePriceInCents(course.price);

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <div className="relative grid min-h-[60svh] w-full">
                {course.image && (
                    <SanityImage
                        src={urlFor(course.image).url() || ""}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="100vw"
                        loading="eager"
                        fetchPriority="high"
                    />
                )}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background to-background/85 backdrop-grayscale" />
                <div className="relative container mx-auto flex flex-col justify-end px-4 pt-6 pb-10 md:pt-8 md:pb-12">
                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Full navigation lets the browser scroll to the streamed catalog anchor. */}
                    <a
                        href="/#courses"
                        className="mb-4 flex min-h-11 w-fit items-center text-foreground hover:underline md:mb-6"
                    >
                        <ArrowLeft aria-hidden="true" className="mr-2 h-5 w-5 shrink-0" />
                        Back to Courses
                    </a>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="min-w-0 break-words">
                            <div className="flex items-center gap-2 mb-4">
                                <span className="rounded-full border border-border bg-background/90 px-3 py-1 text-sm font-medium text-foreground backdrop-blur-sm">
                                    {course.category?.name || "Uncategorized"}
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                                {course.title}
                            </h1>
                            <p className="text-lg text-foreground max-w-2xl">
                                {course.description}
                            </p>
                        </div>
                        <div className="rounded-lg border border-border bg-background/90 p-6 backdrop-blur-sm md:min-w-[300px] md:shrink-0">
                            {priceInCents !== null && (
                                <div className="text-3xl font-bold text-foreground mb-4">
                                    {formatCoursePrice(priceInCents)}
                                </div>
                            )}
                            {priceInCents === null && !isEnrolled ? (
                                <p className="font-medium text-foreground">Enrollment unavailable</p>
                            ) : userId ? (
                                <EnrollButton courseId={course._id} isEnrolled={isEnrolled} />
                            ) : (
                                <a
                                    href="/account/login"
                                    className="flex h-12 w-full items-center justify-center rounded-lg bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90"
                                >
                                    Sign in to Enroll
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <div className="bg-card rounded-lg p-6 mb-8 border border-border">
                            <h2 className="text-2xl font-bold mb-4">Course Content</h2>
                            <div className="space-y-4">
                                {course.modules?.map((module, index) => (
                                    <div
                                        key={module._id}
                                        className="border border-border rounded-lg"
                                    >
                                        <div className="p-4 border-b border-border">
                                            <h3 className="font-medium">
                                                Module {index + 1}: {module.title}
                                            </h3>
                                        </div>
                                        <div className="divide-y divide-border">
                                            {module.lessons?.map((lesson, lessonIndex) => (
                                                <div
                                                    key={lesson._id}
                                                    className="p-4 hover:bg-muted/50 transition-colors"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium">
                                                            {lessonIndex + 1}
                                                        </div>
                                                        <div className="flex items-center gap-3 text-foreground">
                                                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                                                            <span className="font-medium">
                                                                {lesson.title}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div>
                        <div className="bg-card rounded-lg p-6 sticky top-4 border border-border">
                            <h2 className="text-xl font-bold mb-4">Instructor</h2>
                            {course.instructor && (
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        {course.instructor.photo && (
                                            <div className="relative h-12 w-12">
                                                <SanityImage
                                                    src={urlFor(course.instructor.photo).url() || ""}
                                                    alt={course.instructor.name || "Course Instructor"}
                                                    fill
                                                    sizes="48px"
                                                    className="rounded-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div>
                                            <div className="font-medium">
                                                {course.instructor.name}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Instructor
                                            </div>
                                        </div>
                                    </div>
                                    {course.instructor.bio && (
                                        <p className="text-muted-foreground">
                                            {course.instructor.bio}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
