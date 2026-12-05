import { ArrowUpRight, BookOpen, Check, CreditCard, FolderOpen, GraduationCap, ListChecks, Receipt } from "lucide-react";
import { BentoGrid, BentoGridItem } from "@/components/aceternity/bento-grid";
import { SelectionHeading } from "./SelectionHeading";
import styles from "./educator-features.module.css";

function CurriculumPreview() {
  return (
    <div className={styles.curriculum} aria-hidden="true">
      <div className={styles.curriculumHeading}>
        <div className={styles.courseIcon}><BookOpen size={20} /></div>
        <div>
          <span>Course outline</span>
          <strong>Responsive HTML and CSS</strong>
        </div>
      </div>
      <div className={styles.moduleRow}>
        <FolderOpen size={16} />
        <span>Module 1</span>
      </div>
      <ol className={styles.lessons}>
        <li><BookOpen size={15} /><span>Structure the page</span><small>Lesson 1</small></li>
        <li><BookOpen size={15} /><span>Make the layout respond</span><small>Lesson 2</small></li>
      </ol>
    </div>
  );
}

export function EducatorFeatures() {
  return (
    <section id="for-educators" aria-labelledby="educator-heading" className={styles.section}>
      <div className={styles.content}>
        <div className={styles.intro}>
          <div>
            <p className={styles.label}>For educators</p>
            <SelectionHeading id="educator-heading" text={"From lesson plan\nto live course."} />
          </div>
          <a href="#course-preview" className={styles.previewLink}>
            See the learner preview <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <BentoGrid className={styles.grid}>
          <BentoGridItem
            className={`${styles.card} ${styles.primaryCard}`}
            title="Give every lesson its place."
            description="Group lessons into modules and add notes or video so learners can work through them in order."
            icon={<GraduationCap className={styles.featureIcon} size={22} aria-hidden="true" />}
            header={<CurriculumPreview />}
          />
          <BentoGridItem
            className={styles.card}
            title="Choose how learners enroll."
            description="Offer free enrollment or set a price and take payment through Stripe Checkout."
            header={(
              <div className={styles.sample} aria-hidden="true">
                <ul className={styles.routes}>
                  <li><Receipt size={16} /> Free enrollment</li>
                  <li><CreditCard size={16} /> Paid enrollment</li>
                </ul>
              </div>
            )}
          />
          <BentoGridItem
            className={styles.card}
            title="Help learners pick up where they left off."
            description="Learners mark lessons complete and see their progress in My Courses."
            header={(
              <div className={`${styles.sample} ${styles.progressSample}`} aria-hidden="true">
                <div className={styles.progress}>
                  <ListChecks size={17} />
                  <span>My Courses</span>
                  <span className={styles.progressState}><Check size={14} /> Lesson complete</span>
                </div>
                <div className={styles.progressTrack}>
                  <progress value={1} max={2} />
                  <span>1 of 2 lessons</span>
                </div>
              </div>
            )}
          />
        </BentoGrid>
      </div>
    </section>
  );
}
