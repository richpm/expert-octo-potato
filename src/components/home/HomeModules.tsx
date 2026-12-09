/**
 * Homepage modules (temporary composition). Each module is self-contained
 * and rendered from src/content/homepage.ts, so modules can be reordered or
 * replaced per collection without touching the others.
 */
import Link from "next/link";
import type { ArtworkSlot, HomeModule } from "@/content/homepage";
import { getProduct, products } from "@/content/products";
import { Logo } from "@/components/brand/Logo";
import { Placeholder } from "@/components/placeholder/Placeholder";
import { Reveal } from "@/components/motion/Reveal";
import { HorizontalSequence, SequenceItem } from "@/components/motion/HorizontalSequence";
import { AssemblyLineup } from "@/components/assembly/AssemblyLineup";
import { InViewMedia } from "./InViewMedia";
import styles from "./HomeModules.module.css";

function Artwork({ slot, ratio, tone = "glacier", className }: { slot: ArtworkSlot; ratio: string; tone?: "glacier" | "chalk"; className?: string }) {
  return <Placeholder subject={slot.subject} reason={slot.reason} ratio={ratio} tone={tone} className={className} />;
}

/* 1 · Experimental entrance ------------------------------------------------ */
function Entrance({ artwork }: { artwork: ArtworkSlot }) {
  return (
    <section className={styles.entrance} aria-labelledby="home-title">
      <div className={styles.entranceType}>
        <h1 id="home-title" className={styles.entranceLogo}>
          <Logo label="DONKOR" />
        </h1>
        <p className={`${styles.entranceLine} t-display`}>
          <Reveal as="span" variant="mask" className={styles.word}>
            Against
          </Reveal>{" "}
          <Reveal as="span" variant="mask" delay={0.08} className={`${styles.word} ${styles.wordItalic} t-editorial`}>
            the
          </Reveal>{" "}
          <Reveal as="span" variant="mask" delay={0.16} className={`${styles.word} ${styles.wordShift}`}>
            Grain.
          </Reveal>
        </p>
        <nav aria-label="Enter" className={styles.entranceLinks}>
          <Link href="/shop" className={styles.ctaPrimary}>
            Shop
          </Link>
          <Link href="/collection" className={styles.cta}>
            The Assembly
          </Link>
        </nav>
      </div>
      <Artwork slot={artwork} ratio="3 / 4" className={styles.entranceArtwork} />
      <p className={`${styles.compositionNote} t-annotation`}>Temporary homepage composition · Phase 02</p>
    </section>
  );
}

/* 2 · Interactive artistic installation ------------------------------------ */
function Installation({ artwork }: { artwork: ArtworkSlot }) {
  return (
    <section className={styles.installation} aria-labelledby="installation-title">
      <h2 id="installation-title" className="t-annotation">
        02 · Interactive installation
      </h2>
      <Reveal>
        <Artwork slot={artwork} ratio="21 / 9" className={styles.installationArtwork} />
      </Reveal>
    </section>
  );
}

/* 3 · Against the Grain exhibition — vertical scroll moves sideways -------- */
function Exhibition({ artwork }: { artwork: ArtworkSlot }) {
  const jacket = getProduct("jacket-001");
  return (
    <section aria-labelledby="exhibition-title" className={styles.exhibition}>
      <h2 id="exhibition-title" className="visually-hidden">
        Against the grain — exhibition
      </h2>
      <HorizontalSequence label="Exhibition sequence" trackClassName={styles.exhibitionTrack}>
        <SequenceItem className={styles.exType}>
          <p className="t-display">
            In <span className="t-editorial">Plain</span>
            <br />
            Sight.
          </p>
        </SequenceItem>
        {jacket && jacket.media.kind === "video" ? (
          <SequenceItem className={styles.exObject}>
            <InViewMedia media={jacket.media} className={styles.exVideo} label={jacket.name} />
            <Link href={`/product/${jacket.slug}`} className={styles.exCaption} data-cursor="open">
              <span className="t-annotation">01</span>
              <span className={styles.exName}>{jacket.name}</span>
              <span className="t-annotation">Temporary · garment-only rotation</span>
            </Link>
          </SequenceItem>
        ) : null}
        <SequenceItem className={styles.exType}>
          <p className={`${styles.exTypeLow} t-display`}>
            Ordinary <span className="t-editorial">things</span>
          </p>
        </SequenceItem>
        <SequenceItem className={styles.exArtwork}>
          <Artwork slot={artwork} ratio="4 / 5" tone="chalk" />
        </SequenceItem>
        <SequenceItem className={styles.exType}>
          <p className="t-display">
            Out <span className="t-editorial">of</span>
            <br />
            Place.
          </p>
        </SequenceItem>
      </HorizontalSequence>
    </section>
  );
}

/* 4 · Collection preview --------------------------------------------------- */
function CollectionPreview() {
  return (
    <section className={styles.collection} aria-labelledby="collection-title">
      <div className={styles.moduleHead}>
        <Reveal as="h2" variant="mask" className={`${styles.moduleTitle} t-display`}>
          <span id="collection-title">
            The <span className="t-editorial">Assembly</span>
          </span>
        </Reveal>
        <Link href="/collection" className={styles.cta}>
          Enter the Assembly
        </Link>
      </div>
      <AssemblyLineup products={products} variant="preview" label="The Assembly — preview" />
    </section>
  );
}

/* 5 · Material and construction exploration ------------------------------- */
function Material() {
  const systems = [
    { title: "Material Lens", reason: "Awaiting high-resolution material photography · Phase 03", ratio: "1 / 1" },
    { title: "Deconstructed", reason: "Awaiting construction documentation · Phase 03", ratio: "4 / 5" },
    { title: "Material Typography", reason: "Awaiting garment textures · Phase 03", ratio: "16 / 10" },
  ];
  return (
    <section className={styles.material} aria-labelledby="material-title" data-surface="glacier">
      <Reveal as="h2" variant="mask" className={`${styles.materialTitle} t-display`}>
        <span id="material-title">
          Under <span className="t-editorial">the</span> Surface
        </span>
      </Reveal>
      <ul role="list" className={styles.materialGrid}>
        {systems.map((s, i) => (
          <li key={s.title} className={styles.materialItem} style={{ ["--i" as string]: i }}>
            <Reveal delay={i * 0.08}>
              <Placeholder subject={s.title} reason={s.reason} ratio={s.ratio} tone="chalk" />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 6 · Objects and Design Studies ------------------------------------------- */
function ObjectsStudies() {
  const destinations = [
    { href: "/objects", title: "Objects", note: "Physical objects", ratio: "1 / 1" },
    { href: "/design-studies", title: "Design Studies", note: "In Development · Experiments", ratio: "3 / 4" },
    { href: "/archive", title: "Archive", note: "Permanent record", ratio: "4 / 3" },
  ];
  return (
    <section className={styles.destinations} aria-labelledby="destinations-title">
      <h2 id="destinations-title" className="t-annotation">
        06 · Beyond clothing
      </h2>
      <ul role="list" className={styles.destinationList}>
        {destinations.map((d) => (
          <li key={d.href} className={styles.destination}>
            <Link href={d.href} className={styles.destinationLink} data-cursor="open">
              <Placeholder subject={`${d.title} — image`} reason="Awaiting approved content · Phase 04" ratio={d.ratio} />
              <span className={`${styles.destinationTitle} t-display`}>{d.title}</span>
              <span className="t-annotation">{d.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 7 · Closing brand statement ---------------------------------------------- */
function Closing() {
  return (
    <section className={styles.closing} aria-label="Closing statement" data-surface="blue">
      <Reveal as="p" variant="mask" className={`${styles.closingLine} t-display`}>
        Ordinary <span className="t-editorial">things</span>
      </Reveal>
      <Reveal as="p" variant="mask" delay={0.1} className={`${styles.closingLine} ${styles.closingRight} t-display`}>
        Out <span className="t-editorial">of</span> Place.
      </Reveal>
      <Link href="/shop" className={styles.closingCta}>
        Shop
      </Link>
    </section>
  );
}

export function HomeModuleView({ module }: { module: HomeModule }) {
  switch (module.type) {
    case "entrance":
      return <Entrance artwork={module.artwork} />;
    case "installation":
      return <Installation artwork={module.artwork} />;
    case "exhibition":
      return <Exhibition artwork={module.artwork} />;
    case "collection-preview":
      return <CollectionPreview />;
    case "material":
      return <Material />;
    case "objects-studies":
      return <ObjectsStudies />;
    case "closing":
      return <Closing />;
  }
}
