import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { defaultMarket } from "@/lib/commerce/market";
import styles from "@/components/editorial/Editorial.module.css";
import info from "./information.module.css";

export const metadata: Metadata = { title: "Information" };

const TBC = "To be confirmed by DONKOR.";

/**
 * Information — functional only. The internal themes are never displayed
 * (Rev 02 §03, §06). Service information is not yet supplied and stays
 * visibly unconfirmed; the prototype's own behaviour is stated factually.
 */
export default function InformationPage() {
  const groups: { id: string; title: string; rows: [string, string][] }[] = [
    {
      id: "service",
      title: "Client service",
      rows: [
        ["Contact", TBC],
        ["Delivery", `${TBC} Prototype market: ${defaultMarket.country}, ${defaultMarket.currency}.`],
        ["Returns & exchanges", TBC],
        ["Sizing", `${TBC} Size guides on product pages are placeholders.`],
        ["Care", TBC],
      ],
    },
    {
      id: "prototype",
      title: "About this prototype",
      rows: [
        ["Status", "Independent prototype (Creative Revision 02). Not the live DONKOR website and not for public release."],
        ["Purchasing", "No real transactions. Checkout is simulated, collects no payment details and places no order."],
        ["Your data", "Only the shopping bag is saved, in this browser's local storage. Nothing is sent to a server."],
        ["Content", "Placeholders are marked. Measurements and sizes labelled “demonstration” are not product data."],
      ],
    },
    {
      id: "legal",
      title: "Legal",
      rows: [
        ["Terms", TBC],
        ["Privacy policy", TBC],
      ],
    },
  ];

  return (
    <EditorialPage title="Information">
      {groups.map((g) => (
        <section key={g.id} className={styles.section} aria-labelledby={`info-${g.id}`}>
          <h2 id={`info-${g.id}`} className={styles.sectionTitle}>
            {g.title}
          </h2>
          <dl className={info.rows}>
            {g.rows.map(([k, v]) => (
              <div key={k}>
                <dt className="t-annotation">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <nav className={styles.related} aria-label="Related">
        <Link href="/shop">Shop</Link>
        <Link href="/archive">Archive</Link>
      </nav>
    </EditorialPage>
  );
}
