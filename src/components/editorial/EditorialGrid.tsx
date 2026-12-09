/**
 * Reusable editorial modules (Tech Brief §18): photographs, video, sketches,
 * material studies, technical annotations, experimental typography, with
 * project date and description. Asymmetric 12-column grid on desktop; single
 * column on mobile. Unapproved entries render as labelled placeholders and
 * are never presented as authentic DONKOR work.
 */
import { Placeholder } from "@/components/placeholder/Placeholder";
import { Reveal } from "@/components/motion/Reveal";
import { mediaLabel, type EditorialEntry } from "@/content/studies";
import styles from "./Editorial.module.css";

export function EditorialGrid({ entries, label }: { entries: EditorialEntry[]; label: string }) {
  return (
    <ol className={styles.grid} aria-label={label}>
      {entries.map((e, i) => (
        <li
          key={e.id}
          className={styles.entry}
          style={{ "--span": e.span, "--drop": e.drop ?? 0 } as React.CSSProperties}
          data-editorial-entry
          data-media={e.media}
        >
          <Reveal>
            <article className={styles.article} aria-label={e.approved && e.title ? e.title : `Placeholder entry ${i + 1}: ${e.slot}`}>
              <Placeholder
                subject={`${mediaLabel[e.media]} — ${e.slot}`}
                reason="Awaiting founder-approved content"
                ratio={e.ratio}
              />
              <dl className={styles.meta}>
                <div>
                  <dt className="t-annotation">{String(i + 1).padStart(2, "0")} · {mediaLabel[e.media]}</dt>
                  <dd className={styles.title}>{e.title ?? "Title to be confirmed"}</dd>
                </div>
                <div>
                  <dt className="visually-hidden">Date</dt>
                  <dd className="t-annotation">{e.date ?? "Date to be confirmed"}</dd>
                </div>
                <div>
                  <dt className="visually-hidden">Description</dt>
                  <dd className={styles.description}>{e.description ?? "Description awaiting approved content."}</dd>
                </div>
              </dl>
            </article>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
