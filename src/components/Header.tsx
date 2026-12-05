import { UserButton } from "@clerk/nextjs";
import { ArrowUpRight, LibraryBig } from "lucide-react";
import Link from "next/link";
import { getCourseSearchIndex } from "@/sanity/lib/courses/searchCourses";
import { ModeToggle } from "./DarkModeToggle";
import CourseSearch, { MobileHeaderMenu } from "./SearchInput";
import { WeHubBrand } from "./WeHubBrand";
import styles from "./header.module.css";

const navigation = [
  { href: "/#courses", label: "Courses" },
  { href: "/#course-preview", label: "Course preview" },
  { href: "/#for-educators", label: "For educators" },
];

function SiteLinks() {
  return navigation.map(({ href, label }) => (
    <a key={href} href={href}>
      {label}
    </a>
  ));
}

export default function Header({ signedIn }: { signedIn: boolean }) {
  const catalog = getCourseSearchIndex().catch((error: unknown) => {
    console.error("Unable to load course search index", error);
    return null;
  });

  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <div className={styles.inner}>
        <WeHubBrand />

        <nav aria-label="Main navigation" className={styles.desktopNavigation}>
          <SiteLinks />
        </nav>
        <div className={styles.actions}>
          <CourseSearch catalog={catalog} />
          <div className={styles.theme}>
            <ModeToggle />
          </div>
          {signedIn ? (
            <>
              <Link href="/my-courses" prefetch={false} className={styles.myCourses} aria-label="My Courses" title="My Courses">
                <LibraryBig size={18} aria-hidden="true" />
                <span>My Courses</span>
              </Link>
              <UserButton />
            </>
          ) : (
            <a href="/account/login" className={styles.signIn}>
              Sign in <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
          <MobileHeaderMenu panelId="site-mobile-navigation">
            <nav aria-label="Main navigation" className={styles.mobileNavigation}>
              {signedIn && <Link href="/my-courses" prefetch={false}>My Courses</Link>}
              <SiteLinks />
            </nav>
          </MobileHeaderMenu>
        </div>
      </div>
    </header>
  );
}
