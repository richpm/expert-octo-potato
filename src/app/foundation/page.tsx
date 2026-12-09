import type { Metadata } from "next";
import { HorizontalSequence, SequenceItem } from "@/components/motion/HorizontalSequence";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { MotionDemo } from "./MotionDemo";
import styles from "./foundation.module.css";

export const metadata: Metadata = { title: "Foundation review" };

/**
 * Phase 01 review surface — design tokens, substitute typography, motion,
 * cursor and the horizontal sequence primitive. Prototype-only route; it is
 * not part of the approved site architecture and will be removed before any
 * production migration.
 */

const COLORS = [
  { name: "DONKOR Blue", hex: "#1649E8", role: "Expression · working value, pending confirmation", surface: "blue", text: "chalk" },
  { name: "Glacier Blue", hex: "#D9EDFF", role: "Stillness · environment", surface: "glacier", text: "carbon" },
  { name: "Chalk", hex: "#F1F0EA", role: "Primary surface", surface: "chalk", text: "carbon" },
  { name: "Carbon", hex: "#181818", role: "Primary text · inverse surface", surface: "carbon", text: "chalk" },
  { name: "Industrial Silver", hex: "#B5B5B5", role: "Rules & disabled only on light surfaces", surface: "chalk", text: "carbon" },
  { name: "Graphite", hex: "#333333", role: "Secondary text", surface: "carbon", text: "chalk" },
];

const FONTS = [
  { role: "Expressive headlines", approved: "Monument Extended", sub: "Archivo · wdth 125 · 800", cls: "t-display", sample: "Against the Grain" },
  { role: "Artistic contrast", approved: "Editorial New Italic", sub: "Instrument Serif Italic", cls: "t-editorial", sample: "Ordinary things out of place" },
  { role: "Functional information", approved: "Neue Montreal", sub: "Inter Tight", cls: "t-functional", sample: "Size guide · Availability · Add to Bag" },
  { role: "Technical annotation", approved: "Monospace (restrained)", sub: "JetBrains Mono", cls: "t-annotation", sample: "JKT-001 / 910×512 / 30 FPS" },
];

const CURSOR_STATES = ["explore", "rotate", "inspect", "drag", "open", "close"] as const;

export default function FoundationPage() {
  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <p className="t-annotation">Phase 01 — Foundation review · prototype-only route</p>
        <h1 className={`${styles.title} t-display`}>
          Foundation <span className="t-editorial">review</span>
        </h1>
        <p className={styles.lead}>
          Tokens, temporary typography, motion and cursor behaviour for approval. All typefaces on this page are
          documented substitutes and are not final.
        </p>
      </header>

      {/* ---- Colour ------------------------------------------------------ */}
      <section className={styles.section} aria-labelledby="colour">
        <h2 id="colour" className={`${styles.h2} t-annotation`}>01 · Colour — approved working palette</h2>
        <ul role="list" className={styles.swatches}>
          {COLORS.map((c) => (
            <li
              key={c.name}
              className={styles.swatch}
              data-surface={c.surface}
              style={{ background: c.hex, color: c.text === "chalk" ? "var(--c-chalk)" : "var(--c-carbon)" }}
            >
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
        <h2 id="type" className={`${styles.h2} t-annotation`}>02 · Typography — substitutes, not final</h2>
        <ul role="list" className={styles.fonts}>
          {FONTS.map((f) => (
            <li key={f.role} className={styles.font}>
              <span className="t-annotation">
                {f.role} — approved: {f.approved} · substitute: {f.sub}
              </span>
              <span className={`${styles.fontSample} ${f.cls}`}>{f.sample}</span>
            </li>
          ))}
        </ul>

        <p className={`${styles.h2} t-annotation`}>Brief compositions · specimen only</p>
        <div className={styles.compositions}>
          <p className={styles.compA}>
            <span className="t-display">Against</span> <span className="t-editorial">the</span>{" "}
            <span className="t-display">Grain.</span>
          </p>
          <p className={styles.compB}>
            <span className="t-display">In</span> <span className="t-editorial">Plain</span>{" "}
            <span className="t-display">Sight.</span>
          </p>
          <p className={styles.compC}>
            <span className="t-display">Ordinary</span> <span className="t-editorial">things</span>{" "}
            <span className="t-display">Out</span> <span className="t-editorial">of</span>{" "}
            <span className="t-display">Place.</span>
          </p>
        </div>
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
          <div className={styles.zone} data-surface="carbon" style={{ background: "var(--c-carbon)", color: "var(--c-chalk)" }}>
            <span className="t-annotation">Carbon · inverts</span>
            <a href="#cursor">Interactive link</a>
          </div>
          <div className={styles.zone} data-surface="glacier" style={{ background: "var(--c-glacier-blue)" }}>
            <span className="t-annotation">Glacier · solid Carbon</span>
            <a href="#cursor">Interactive link</a>
          </div>
          <div className={styles.zone} data-surface="blue" style={{ background: "var(--c-donkor-blue)", color: "var(--c-chalk)" }}>
            <span className="t-annotation">DONKOR Blue · solid Chalk</span>
            <a href="#cursor">Interactive link</a>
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
