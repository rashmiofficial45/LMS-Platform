import type { Metadata } from "next";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Suspense } from "react";

import { CourseCatalog } from "@/components/home/CourseCatalog";
import { CoursePreview, CoursePreviewFallback } from "@/components/home/CoursePreview";
import { EducatorFeatures } from "@/components/home/EducatorFeatures";
import { HomeEntrance, HomeMotion } from "@/components/home/HomeMotion";
import { RestoreCatalogAnchor } from "@/components/home/RestoreCatalogAnchor";
import { StudioFeatures } from "@/components/home/StudioFeatures";
import { WeHubBrand } from "@/components/WeHubBrand";
import styles from "@/components/home/landing.module.css";
import { getCourses } from "@/sanity/lib/courses/getCourses";

export const metadata: Metadata = {
  title: "WeHub — Create and take online courses",
  description: "Publish courses with modules, lessons, and free or paid enrollment. Explore WeHub’s course catalog and learn at your own pace.",
};

export const revalidate = 3600;

async function FeaturedCourses() {
  return <CourseCatalog courses={await getCourses()} />;
}

function CatalogFallback() {
  return (
    <section className={styles.catalogFallback} aria-labelledby="catalog-loading-heading">
      <h2 id="catalog-loading-heading">Course catalog</h2>
      <p role="status">Loading courses…</p>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <div className={styles.home}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <HomeMotion>
            <HomeEntrance className={styles.heroInner}>
              <h1 id="hero-title">
                Teach what{" "}
                <span className={styles.heroSelection}>
                  you know.
                  <span className={styles.selectionFrame} aria-hidden="true" />
                  <span className={styles.selectionLabel} aria-hidden="true">Course builder</span>
                </span>{" "}
                <em>Learn by doing.</em>
              </h1>
              <p className={styles.heroDescription}>
                Publish free or paid courses with lessons, videos, and exercises. Give learners a clear
                path through the material and a place to track their progress.
              </p>
              <div className={styles.actions}>
                <a href="#courses" className={styles.primaryAction}>
                  Browse courses <ArrowRight aria-hidden="true" size={18} />
                </a>
                <a href="#course-preview" className={styles.secondaryAction}>
                  See a sample course <ArrowDown aria-hidden="true" size={17} />
                </a>
              </div>
            </HomeEntrance>
          </HomeMotion>
        </section>

        <div id="how-it-works">
          <div id="course-preview">
            <Suspense fallback={<CoursePreviewFallback />}>
              <CoursePreview />
            </Suspense>
          </div>
        </div>

        <div id="courses">
          <RestoreCatalogAnchor />
          <Suspense fallback={<CatalogFallback />}>
            <FeaturedCourses />
          </Suspense>
        </div>

        <StudioFeatures />
        <EducatorFeatures />

        <section className={styles.closing} aria-labelledby="closing-title">
          <h2 id="closing-title">Start with a free course.</h2>
          <p>Find a topic you’re curious about, see what’s inside, and learn at your own pace.</p>
          <a href="#courses" className={styles.primaryAction}>
            Explore the catalog <ArrowRight aria-hidden="true" size={18} />
          </a>
        </section>
      </div>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <WeHubBrand />
          <nav aria-label="Footer navigation">
            <a href="#courses">Courses</a>
            <a href="#course-preview">Course preview</a>
            <a href="#studio-tools">Studio tools</a>
            <a href="#for-educators">For educators</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
