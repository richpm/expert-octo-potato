import type { Metadata } from "next";
import Link from "next/link";
import { MotionDemo } from "./MotionDemo";
import styles from "./foundation.module.css";

export const metadata: Metadata = { title: "Foundation review" };

/**
 * Review surface (updated for Creative Revision 02) — palette, single
 * type family, motion and the horizontal sequence
 * primitive; links to the chandelier proof of concept. Prototype-only route; it is
 * not part of the approved site architecture and will be removed before any
 * production migration.
 */

const COLORS = [
  { name: "Phantom Black", hex: "#000000", role: "Primary dark (replaces Carbon)", surface: "black" },
  { name: "Chalk", hex: "#F1F0EA", role: "Primary light", surface: "chalk" },
  { name: "DONKOR Blue", hex: "#0066ED", role: "Selective accent · final (D-015)", surface: "blue" },
  { name: "Glacier Blue", hex: "#D9EDFF", role: "Product environments · transitions", surface: "glacier" },
  { name: "Industrial Silver", hex: "#B5B5B5", role: "Supporting", surface: "chalk" },
];

const WEIGHTS = [
  { role: "Black — department & editorial headings", cls: "t-display", sample: "Ready-to-wear" },
  { role: "Bold — navigation, product names, actions", cls: "t-name", sample: "Leather jacket · Add to bag" },
  { role: "Medium — prices, date, time, location", cls: "t-price", sample: "Price to be confirmed · 18 Dec 2026 · Atlanta, Georgia" },
  { role: "Regular — body", cls: "t-editorial", sample: "Shipping & Returns, Care and Size & Fit open below." },
]


export default function FoundationPage() {
  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <p className="t-annotation">Prototype-only review route · Revision 04</p>
        <h1 className={`${styles.title} t-display`}>Foundation review</h1>
        <p className={styles.lead}>
          Palette, typography and motion. Inter Tight is the private-preview fallback for ABC Monument Grotesk
          (D-057) and is not final.
        </p>
        <p>
          <Link href="/prototype/chandelier">Chandelier — technical proof of concept</Link>
        </p>
      </header>

      {/* ---- Colour ------------------------------------------------------ */}
      <section className={styles.section} aria-labelledby="colour">
        <h2 id="colour" className={`${styles.h2} t-annotation`}>01 · Colour — Revision 02 palette</h2>
        <ul role="list" className={styles.swatches}>
          {COLORS.map((c) => (
            <li key={c.name} className={styles.swatch}>
              <span className={styles.chip} data-surface={c.surface} style={{ background: c.hex }} aria-hidden="true" />
              <span className={styles.swatchName}>{c.name}</span>
              <span className="t-annotation">{c.hex}</span>
              <span className={`${styles.swatchRole} t-annotation`}>{c.role}</span>
            </li>
          ))}
        </ul>
        <div className={styles.duality}>
          <div data-surface="blue" className={styles.dualityBlue}>
            <span className="t-display">Expression</span>
          </div>
          <div data-surface="glacier" className={styles.dualityGlacier}>
            <span className="t-editorial">Stillness</span>
          </div>
        </div>
      </section>

      {/* ---- Typography -------------------------------------------------- */}
      <section className={styles.section} aria-labelledby="type">
        <h2 id="type" className={`${styles.h2} t-annotation`}>02 · Typography — private-preview fallback (not ABC Monument Grotesk)</h2>
        <ul role="list" className={styles.fonts}>
          {WEIGHTS.map((f) => (
            <li key={f.role} className={styles.font}>
              <span className="t-annotation">{f.role}</span>
              <span className={`${styles.fontSample} ${f.cls}`}>{f.sample}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- Motion ------------------------------------------------------ */}
      <section className={styles.section} aria-labelledby="motion">
        <h2 id="motion" className={`${styles.h2} t-annotation`}>03 · Motion — starting values</h2>
        <MotionDemo />
        <p className={styles.note}>
          Page scrolling uses Lenis (lerp 0.085) driven by the GSAP ticker. Reduced-motion visitors get native
          scrolling and instant transitions. Checkout always uses native scrolling.
        </p>
      </section>



      <section className={styles.section} aria-label="End of review">
        <p className={styles.note}>End of foundation review.</p>
      </section>
    </div>
  );
}
