/**
 * Homepage (Creative Revision 02 §11): campaign → editorial juxtaposition
 * → collection discovery. Imagery leads; there are no statements or
 * slogans. Shop is reachable from the header, the campaign and the
 * collection.
 */
import Link from "next/link";
import { campaign, juxtaposition, type ArtworkSlot } from "@/content/homepage";
import { getProduct, products } from "@/content/products";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { HorizontalSequence, SequenceItem } from "@/components/motion/HorizontalSequence";
import { AssemblyLineup } from "@/components/assembly/AssemblyLineup";
import { InViewMedia } from "./InViewMedia";
import styles from "./HomeModules.module.css";

/* 1 · Campaign ------------------------------------------------------------- */
export function Campaign() {
  return (
    <section className={styles.campaign} aria-labelledby="home-title" data-surface="media-dark" data-campaign>
      <h1 id="home-title" className="visually-hidden">
        DONKOR
      </h1>
      <Placeholder
        subject={campaign.subject}
        reason={campaign.reason}
        tone="black"
        surface="media-dark"
        className={styles.campaignMedia}
      />
      <Link href="/shop" className={styles.campaignShop} data-tone="light">
        Shop
      </Link>
    </section>
  );
}

/* 2 · Editorial juxtaposition ---------------------------------------------- */
export function Juxtaposition() {
  const jacket = getProduct("jacket-001");
  return (
    <section aria-label="Editorial" className={styles.juxtaposition}>
      <HorizontalSequence label="Editorial sequence" trackClassName={styles.track}>
        {juxtaposition.map((slot, i) =>
          slot === "jacket" ? (
            jacket && jacket.media.kind === "video" ? (
              <SequenceItem key="jacket" className={styles.garment}>
                <InViewMedia media={jacket.media} className={styles.garmentMedia} label={jacket.name} />
                <Link href={`/product/${jacket.slug}`} className={styles.garmentLink} data-cursor="open">
                  {jacket.name}
                </Link>
              </SequenceItem>
            ) : null
          ) : (
            <SequenceItem key={i} className={styles[`slot${i % 3}` as "slot0" | "slot1" | "slot2"]}>
              <Artwork slot={slot} />
            </SequenceItem>
          ),
        )}
      </HorizontalSequence>
    </section>
  );
}

function Artwork({ slot }: { slot: ArtworkSlot }) {
  return <Placeholder subject={slot.subject} reason={slot.reason} ratio={slot.ratio} tone="chalk" surface="media" />;
}

/* 3 · Collection discovery ------------------------------------------------- */
export function CollectionDiscovery() {
  return (
    <section className={styles.collection} aria-labelledby="collection-title">
      <div className={styles.collectionHead}>
        <h2 id="collection-title" className={`${styles.collectionTitle} t-display`}>
          Collection
        </h2>
        <nav aria-label="Collection" className={styles.collectionLinks}>
          <Link href="/collection">View collection</Link>
          <Link href="/shop">Shop</Link>
        </nav>
      </div>
      <AssemblyLineup products={products} variant="preview" label="Collection — preview" />
    </section>
  );
}
