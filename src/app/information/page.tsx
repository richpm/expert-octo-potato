import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/editorial/EditorialPage";
import { defaultMarket } from "@/lib/commerce/market";
import styles from "@/components/editorial/Editorial.module.css";
import info from "./information.module.css";

export const metadata: Metadata = { title: "Information" };

const TBC = "To be confirmed by DONKOR.";

/**
 * Information. DONKOR does not explain its philosophy — the approved phrases
 * stand alone. Service information is not yet supplied and stays visibly
 * unconfirmed; the prototype's own behaviour is stated factually.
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
        ["Status", "Independent prototype V.01. Not the live DONKOR website and not for public release."],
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
    <EditorialPage route="/information" title="Information">
      <ul className={info.phrases} aria-label="DONKOR">
        <li className="t-display">Experimental Design &amp; Supply</li>
        <li className="t-editorial">Against the Grain</li>
        <li className="t-display">In Plain Sight</li>
        <li className="t-editorial">Ordinary Things Out of Place</li>
      </ul>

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
        <Link href="/design-studies">Design Studies</Link>
        <Link href="/archive">The Archive</Link>
      </nav>
    </EditorialPage>
  );
}
