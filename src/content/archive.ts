/**
 * Archive — Revision 04 §09 (D-079). Past collections, one-of-one pieces,
 * discontinued products and past campaigns; not a shop.
 *
 * Chronology: only verified dates group an entry (year → month). Nothing
 * is dated by guesswork: entries with `date: null` stay ungrouped.
 * The brown textured jacket (IMG_9725) is discontinued and lives here.
 * Labelled placeholders demonstrate density until more archive material is
 * supplied; they carry no titles or dates.
 */
import { brownJacket, filmFullLength, filmMid, filmPortrait, leatherProfile, srcSet } from "./campaign";

export type ArchiveEntry = {
  id: string;
  /** Verified "YYYY-MM" or "YYYY", else null (ungrouped). */
  date: string | null;
  kind: "photo" | "placeholder";
  src?: string;
  srcSet?: string;
  width?: number;
  height?: number;
  /** Accessible description (no visible captions under tiles). */
  alt: string;
  /**
   * Where the photograph was taken (Rev 05 §11) — VERIFIED metadata only
   * (founder-confirmed or embedded capture GPS). null = unknown: no tag is
   * shown. Never inferred from the image. The supplied originals carry no
   * GPS and no capture date, so every entry is null for now.
   */
  location: string | null;
};

const brown = brownJacket.status === "supplied" ? brownJacket : null;

export const archiveEntries: ArchiveEntry[] = [
  ...(brown
    ? [
        {
          id: "brown-textured-jacket",
          date: null,
          kind: "photo" as const,
          src: brown.src[0].url,
          srcSet: srcSet(brown),
          width: brown.width,
          height: brown.height,
          alt: `${brown.alt} (discontinued)`,
          location: null,
        },
      ]
    : []),
  ...Array.from({ length: 23 }, (_, i) => ({
    id: `archive-placeholder-${String(i + 1).padStart(2, "0")}`,
    date: null,
    kind: "placeholder" as const,
    alt: "Archive placeholder — awaiting material",
    location: null,
  })),
];

export type ArchiveGroup = { key: string; label: string; entries: ArchiveEntry[] };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Chronological groups (newest first), then the ungrouped entries. */
export function groupArchive(entries: ArchiveEntry[]): ArchiveGroup[] {
  const dated = new Map<string, ArchiveEntry[]>();
  const undated: ArchiveEntry[] = [];
  for (const e of entries) {
    if (e.date && /^\d{4}(-\d{2})?$/.test(e.date)) dated.set(e.date, [...(dated.get(e.date) ?? []), e]);
    else undated.push(e);
  }
  const groups = [...dated.keys()].sort().reverse().map((k) => {
    const [y, m] = k.split("-");
    return { key: k, label: m ? `${MONTHS[Number(m) - 1]} ${y}` : y, entries: dated.get(k)! };
  });
  if (undated.length) groups.push({ key: "undated", label: "Undated", entries: undated });
  return groups;
}

/**
 * Rev 08 Stage 06 — Archive interaction TEST SET (separate preview route
 * /archive/test only, never the Archive itself). Reuses approved campaign
 * photographs and unaltered film stills purely to exercise zoom, pan, drag
 * between photographs, pinch and overview with several images. Not archive
 * content; nothing here is dated or located.
 */
const testPhoto = (img: typeof leatherProfile): ArchiveEntry =>
  img.status === "supplied"
    ? { id: `test-${img.id}`, date: null, kind: "photo", src: img.src[img.src.length - 1].url, srcSet: srcSet(img), width: img.width, height: img.height, alt: img.alt, location: null }
    : { id: `test-${img.id}`, date: null, kind: "placeholder", alt: img.subject, location: null };

export const archiveTestEntries: ArchiveEntry[] = [
  ...archiveEntries.filter((e) => e.kind === "photo"),
  ...[leatherProfile, filmFullLength, filmMid, filmPortrait].map(testPhoto),
  {
    id: "test-closeup",
    date: null,
    kind: "photo" as const,
    src: "/media/campaign/campaign-photo-01-closeup-460.webp",
    width: 460,
    height: 460,
    alt: "Close-up of the leather jacket's sleeve zip, mesh opening and pocket",
    location: null,
  },
].filter((e) => e.kind === "photo");
