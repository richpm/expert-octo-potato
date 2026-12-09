import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { EditorialGrid } from "@/components/editorial/EditorialGrid";
import { getDivision } from "@/content/studies";
import styles from "@/components/editorial/Editorial.module.css";

export const metadata: Metadata = { title: "The Archive" };

/**
 * The Archive — ONE destination (D-009), reachable from the directory, the
 * footer, Design Studies and its sibling divisions.
 */
export default function ArchivePage() {
  const d = getDivision("archive");
  return (
    <EditorialPage
      route="/archive"
      title="The"
      italic="Archive"
      crumbs={[{ href: "/design-studies", label: "Design Studies" }]}
      intro={<p>{d.description}</p>}
    >
      <EditorialGrid entries={d.entries} label="Archive entries" />
      <nav className={styles.related} aria-label="Related">
        <Link href="/design-studies/in-development">In Development</Link>
        <Link href="/design-studies/experiments">Experiments</Link>
        <Link href="/collection">The current Assembly</Link>
      </nav>
    </EditorialPage>
  );
}
