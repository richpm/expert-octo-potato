import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { EditorialGrid } from "@/components/editorial/EditorialGrid";
import { getDivision } from "@/content/studies";
import styles from "@/components/editorial/Editorial.module.css";

export const metadata: Metadata = { title: "In Development — Design Studies" };

export default function InDevelopmentPage() {
  const d = getDivision("in-development");
  return (
    <EditorialPage
      route={d.href}
      title="In"
      italic="Development"
      crumbs={[{ href: "/design-studies", label: "Design Studies" }]}
      intro={
        <>
          <p>{d.description}</p>
          <p className="t-annotation">Selected unfinished work only. Private or sensitive development material is never shown.</p>
        </>
      }
    >
      <EditorialGrid entries={d.entries} label="In Development entries" />
      <nav className={styles.related} aria-label="Related">
        <Link href="/design-studies/experiments">Experiments</Link>
        <Link href="/archive">The Archive</Link>
      </nav>
    </EditorialPage>
  );
}
