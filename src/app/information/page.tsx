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
 * Section ids are the footer's anchors (Rev 04 §04).
 */
export default function InformationPage() {
  const groups: { id: string; title: string; rows: [string, string][] }[] = [
    { id: "contact", title: "Contact", rows: [["Client service", TBC], ["Manufacturing", `By email only. ${TBC}`]] },
    {
      id: "shipping",
      title: "Shipping",
      rows: [["Delivery", `${TBC} Prototype market: ${defaultMarket.country}, ${defaultMarket.currency}.`]],
    },
    { id: "returns", title: "Returns", rows: [["Returns & exchanges", TBC]] },
    { id: "auctions", title: "Auctions", rows: [["Terms", `${TBC} One-of-one pieces only.`]] },
    { id: "privacy", title: "Privacy", rows: [["Privacy policy", TBC], ["Terms", TBC]] },
    {
      id: "preview",
      title: "Private preview",
      rows: [
        ["Status", "Independent prototype (Revision 04). Not the live DONKOR website and not for public release."],
        ["Purchasing", "No real transactions. Checkout and auctions are simulated; no payment details are collected."],
        ["Your data", "Only the bag and motion setting are saved, in this browser. Nothing is sent to a server."],
        ["Typeface", "Shown in a private-preview fallback (Inter Tight), not the approved ABC Monument Grotesk."],
        ["Content", "Pending product information is marked “To be confirmed”. Auction figures are test data."],
      ],
    },
  ];

  return (
    <EditorialPage title="Information">
      {groups.map((g) => (
        <section key={g.id} id={g.id} className={styles.section} aria-labelledby={`info-${g.id}`}>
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
