import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { divisions } from "@/content/studies";
import styles from "@/components/editorial/Editorial.module.css";

export const metadata: Metadata = { title: "Design Studies" };

/** Design Studies — permanent destination for DONKOR's broader practice (Creative Brief §13). */
export default function DesignStudiesPage() {
  return (
    <EditorialPage
      route="/design-studies"
      title="Design"
      italic="Studies"
      intro={
        <p className="t-annotation">
          Three divisions. All entries are placeholders until founder-approved work is supplied.
        </p>
      }
    >
      <ol className={styles.divisions} aria-label="Divisions">
        {divisions.map((d, i) => (
          <li key={d.id} className={styles.division}>
            <Link href={d.href} className={styles.divisionLink} data-cursor="open">
              <span className="t-annotation">{String(i + 1).padStart(2, "0")}</span>
              <span className={styles.divisionLabel}>{d.label}</span>
              <span className={styles.divisionDesc}>{d.description}</span>
            </Link>
          </li>
        ))}
      </ol>
    </EditorialPage>
  );
}
