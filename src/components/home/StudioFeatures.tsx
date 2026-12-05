import Link from "next/link";
import { ArrowUpRight, Braces, CircleCheck, Eye, FileText, Layers3, ListTree, UsersRound } from "lucide-react";

import { BentoGrid, BentoGridItem } from "@/components/aceternity/bento-grid";
import { StudioGlass } from "./StudioGlass";
import { SelectionHeading } from "./SelectionHeading";
import styles from "./studio-features.module.css";

export function StudioFeatures() {
  return (
    <section id="studio-tools" aria-labelledby="studio-heading" className={styles.section}>
      <div className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>WeHub Studio</p>
          <SelectionHeading id="studio-heading" text="From draft to published." />
          <p className={styles.overview}>Build and organize a course in Structure, review edits on the page in Presentation, and check the underlying data in Vision.</p>
        </div>
        <div className={styles.links}>
          <a href="#admin-preview" className={styles.tryLink}>Try the Admin demo <ArrowUpRight size={17} aria-hidden="true" /></a>
          <Link href="/studio" prefetch={false}>Open Studio <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>

      <BentoGrid className={styles.grid}>
        <BentoGridItem
          className={`${styles.card} ${styles.structure}`}
          icon={<Layers3 className={styles.icon} size={19} aria-hidden="true" />}
          title="Structure"
          description="Organize lessons into modules and manage course details and pricing. Keep the published version live while you work on a draft."
          header={
            <StudioGlass>
              <div className={styles.visualBar}><span>Course content</span><span className={styles.chip}>Draft</span></div>
              <dl className={styles.courseFields}>
                <div><dt>Course title</dt><dd>Responsive HTML and CSS</dd></div>
                <div><dt>Enrollment</dt><dd>Free</dd></div>
              </dl>
              <div className={styles.curriculum}>
                <div className={styles.visualRow}><ListTree size={16} /> Guided Practice</div>
                <div className={styles.visualLesson}><FileText size={14} /> Structure the page</div>
                <div className={styles.visualLesson}><FileText size={14} /> Make the layout respond</div>
              </div>
            </StudioGlass>
          }
        />
        <BentoGridItem
          className={`${styles.card} ${styles.presentation}`}
          icon={<Eye className={styles.icon} size={19} aria-hidden="true" />}
          title="Presentation"
          description="Select content on the page to open its field in Studio. Review the draft in context and publish when it’s ready."
          header={
            <StudioGlass>
              <div className={styles.visualBar}><span>Page preview</span><span className={styles.chip}>Draft</span></div>
              <div className={styles.pageCanvas}>
                <span className={styles.fieldLabel}>Course title</span>
                <strong className={styles.pageTitle}>Responsive HTML and CSS</strong>
                <p>Build an accessible event page that adapts from a phone to a wide screen.</p>
              </div>
              <span className={styles.liveState}><CircleCheck size={14} /> Live draft preview</span>
            </StudioGlass>
          }
        />
        <BentoGridItem
          className={`${styles.card} ${styles.vision}`}
          icon={<Braces className={styles.icon} size={19} aria-hidden="true" />}
          title="Vision"
          description="Run GROQ queries and inspect the JSON results to check fields, references, and what a site query returns."
          header={
            <StudioGlass>
              <div className={styles.visualBar}><span>GROQ query</span><span className={styles.chip}>Vision</span></div>
              <code className={styles.queryCode}>
                {'*[_type == '}<span>&quot;course&quot;</span>{']'}<br />
                {'[slug.current =='}<br />
                {'  '}<span>&quot;responsive-html-and-css&quot;</span>{'][0]'}<br />
                {'{ title, price }'}
              </code>
              <div className={styles.result}>
                <span className={styles.fieldLabel}>JSON result</span>
                <code>{'{'}<br />{'  "title": '}<span>&quot;Responsive HTML and CSS&quot;</span>{','}<br />{'  "price": 0'}<br />{'}'}</code>
              </div>
            </StudioGlass>
          }
        />
      </BentoGrid>

      <div className={styles.operations}>
        <UsersRound size={22} aria-hidden="true" />
        <div>
          <h3>Manage the people and courses behind the catalog.</h3>
          <p>In the Admin Dashboard, open a course to see its enrollments. Manage instructor and student records, review a student’s completed lessons, and organize the catalog with categories.</p>
        </div>
      </div>
    </section>
  );
}
