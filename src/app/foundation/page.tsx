import type { Metadata } from "next";
import { HorizontalSequence, SequenceItem } from "@/components/motion/HorizontalSequence";
import Link from "next/link";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { MotionDemo } from "./MotionDemo";
import styles from "./foundation.module.css";

export const metadata: Metadata = { title: "Foundation review" };

/**
 * Review surface (updated for Creative Revision 02) — palette, single
 * substitute type family, motion, cursor and the horizontal sequence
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
  { role: "Headline — bold, tight", cls: "t-display", sample: "Collection" },
  { role: "Product name — confident", cls: "t-name", sample: "Charcoal-grey distressed jacket" },
  { role: "Navigation & information — clean", cls: "t-functional", sample: "Size & Fit · Shipping & Returns · Add to Bag" },
  { role: "Label", cls: "t-annotation", sample: "Temporary asset · Price to be confirmed" },
];

const CURSOR_STATES = ["explore", "rotate", "inspect", "drag", "open", "close"] as const;

export default function FoundationPage() {
  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <p className="t-annotation">Prototype-only review route · Creative Revision 02</p>
        <h1 className={`${styles.title} t-display`}>Foundation review</h1>
        <p className={styles.lead}>
          Palette, typography, motion and cursor behaviour for approval. Inter Tight substitutes for Neue Haas Grotesk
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
        <h2 id="type" className={`${styles.h2} t-annotation`}>02 · Typography — one family, selected weights</h2>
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

      {/* ---- Cursor ------------------------------------------------------ */}
      <section className={styles.section} aria-labelledby="cursor">
        <h2 id="cursor" className={`${styles.h2} t-annotation`}>04 · Cursor — desktop only</h2>
        <div className={styles.zones}>
          <div className={styles.zone} data-surface="chalk">
            <span className="t-annotation">Chalk · inverts</span>
            <a href="#cursor">Interactive link</a>
          </div>
          <div className={styles.zone} data-surface="black" style={{ background: "var(--c-black)", color: "var(--c-chalk)" }}>
            <span className="t-annotation">Black · inverts</span>
            <a href="#cursor">Interactive link</a>
          </div>
          <div className={styles.zone} data-surface="glacier" style={{ background: "var(--c-glacier-blue)" }}>
            <span className="t-annotation">Glacier · solid Black</span>
            <a href="#cursor">Interactive link</a>
          </div>
          <div className={`${styles.zone} ${styles.zoneBlue}`} data-surface="blue">
            <span>Blue · solid Chalk</span>
            <a href="#cursor">Link</a>
          </div>
          <div className={styles.zone} data-surface="media" data-cursor="rotate">
            <Placeholder subject="Product media" reason="Outline cursor · never inverts imagery" ratio="auto" surface="media" className={styles.zoneMedia} />
          </div>
          <label className={`${styles.zone} ${styles.zoneInput}`}>
            <span className="t-annotation">Text input · native cursor</span>
            <input type="text" placeholder="Type here" className={styles.input} />
          </label>
        </div>
        <ul role="list" className={styles.states}>
          {CURSOR_STATES.map((s) => (
            <li key={s} className={styles.state} data-cursor={s}>
              <span className="t-annotation">data-cursor=&quot;{s}&quot;</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- Horizontal sequence ---------------------------------------- */}
      <section aria-labelledby="sequence" className={styles.sectionFlush}>
        <h2 id="sequence" className={`${styles.h2} ${styles.sectionPad} t-annotation`}>
          05 · Selective horizontal movement — primitive (placeholders)
        </h2>
        <HorizontalSequence label="Horizontal sequence demonstration">
          {Array.from({ length: 6 }, (_, i) => (
            <SequenceItem key={i} className={styles.seqItem}>
              <a href="#sequence" className={styles.seqLink}>
                <Placeholder subject={`Sequence item ${String(i + 1).padStart(2, "0")}`} reason="Demonstration only" ratio="3 / 4" tone={i % 2 ? "glacier" : "chalk"} />
              </a>
            </SequenceItem>
          ))}
        </HorizontalSequence>
      </section>

      <section className={styles.section} aria-label="End of review">
        <p className={styles.note}>End of foundation review.</p>
      </section>
    </div>
  );
}
