import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { EditorialGrid } from "@/components/editorial/EditorialGrid";
import { getDivision } from "@/content/studies";
import styles from "@/components/editorial/Editorial.module.css";

export const metadata: Metadata = { title: "Experiments — Design Studies" };

export default function ExperimentsPage() {
  const d = getDivision("experiments");
  return (
    <EditorialPage
      route={d.href}
      title="Experiments"
      crumbs={[{ href: "/design-studies", label: "Design Studies" }]}
      surface="glacier"
      intro={
        <>
          <p>{d.description}</p>
          <p className="t-annotation">Creative studies that may or may not become commercial products. Purchasable objects live in Objects.</p>
        </>
      }
    >
      <EditorialGrid entries={d.entries} label="Experiments entries" />
      <nav className={styles.related} aria-label="Related">
        <Link href="/objects">Objects</Link>
        <Link href="/design-studies/in-development">In Development</Link>
        <Link href="/archive">The Archive</Link>
      </nav>
    </EditorialPage>
  );
}
