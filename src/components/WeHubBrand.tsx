import Image from "next/image";
import Link from "next/link";
import styles from "./wehub-brand.module.css";

export function WeHubBrand() {
  return (
    <Link href="/" prefetch={false} className={styles.brand} aria-label="WeHub home">
      <Image
        className={styles.mark}
        src="/wehub/open-book.webp"
        width={96}
        height={96}
        alt=""
        loading="eager"
        unoptimized
      />
      <span className={styles.wordmark} aria-hidden="true">
        <span className={styles.we}>We</span><span>Hub</span>
      </span>
    </Link>
  );
}
