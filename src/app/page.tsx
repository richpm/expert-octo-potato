import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Placeholder } from "@/components/placeholder/Placeholder";
import styles from "./page.module.css";

/**
 * Homepage — PHASE 01 STAND-IN.
 * The homepage modules (Creative Brief §08, Technical Brief §07) are Phase 02
 * and the opening artwork is unresolved. This page only proves the
 * foundation: logo, header, typography, tokens and immediate shop access.
 */
export default function Home() {
  return (
    <div className={styles.page}>
      <section className={styles.entrance} aria-labelledby="entrance-title">
        <p className={`${styles.meta} t-annotation`}>Prototype V.01 · Phase 01 — Foundation</p>
        <h1 id="entrance-title" className={styles.logoWrap}>
          <Logo className={styles.logo} label="DONKOR" />
        </h1>
        <p className={`${styles.line} t-display`}>
          Experimental <span className="t-editorial">Design</span> &amp; Supply
        </p>
        <div className={styles.links}>
          <Link href="/shop" className={styles.primary}>
            Shop
          </Link>
          <Link href="/collection" className={styles.secondary}>
            Collection
          </Link>
          <Link href="/foundation" className={styles.secondary}>
            Foundation review
          </Link>
        </div>
      </section>

      <section className={styles.artwork} aria-label="Opening artwork">
        <Placeholder
          subject="Homepage opening artwork"
          reason="Unresolved — concepts not approved as final artwork · Phase 02"
          ratio="21 / 9"
          tone="glacier"
          className={styles.artworkBlock}
        />
      </section>
    </div>
  );
}
