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
import { brownJacket, leatherProfile, srcSet } from "./campaign";

export type ArchiveCategory = "campaign" | "garments";
export const archiveCategoryLabel: Record<ArchiveCategory, string> = { campaign: "Campaign", garments: "Garments" };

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
  /** Archive category for the optional filter (Rev 09 §01). */
  category?: ArchiveCategory;
  /** Object-fit inside the square: photographs fill, isolated garments are shown whole. */
  fit?: "cover" | "contain";
  /**
   * Rev 09 §01: PRIVATE-PREVIEW SAMPLE — approved campaign / product material
   * shown only to demonstrate the Archive's density and interaction. Never
   * archival history: no date, no location, labelled on the page.
   */
  sample?: boolean;
  /** Verified provenance shown in the floating label and selection details. */
  source?: string;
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
          category: "garments" as const,
          source: "Discontinued",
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
 * Rev 09 §01 — Archive density restored on /archive itself. Until the
 * archive photography is supplied, approved campaign and product material is
 * shown as a CLEARLY LABELLED PRIVATE-PREVIEW SAMPLE (`sample: true`; the
 * page states it is not archival history). Film frames are unaltered single
 * extractions (`public/media/archive/preview/`); rotation angles are the
 * approved cutout frames. Nothing is dated or located. Set
 * ARCHIVE_PREVIEW_SAMPLE to false (or supply archive entries) to remove it.
 */
export const ARCHIVE_PREVIEW_SAMPLE = true;

const filmFrame = (film: "01" | "02", f: number): ArchiveEntry => {
  const n = String(f).padStart(3, "0");
  const [lg, sm, w, h] = film === "02" ? [1280, 640, 1280, 720] : [960, 480, 960, 960];
  const base = `/media/archive/preview/film-${film}-f${n}`;
  return {
    id: `sample-film-${film}-${n}`,
    date: null,
    kind: "photo",
    src: `${base}-${sm}.webp`,
    srcSet: `${base}-${sm}.webp ${sm}w, ${base}-${lg}.webp ${lg}w`,
    width: w,
    height: h,
    alt: "Campaign film still — the leather jacket worn in a garage at night",
    category: "campaign",
    sample: true,
    source: `Film ${film} · frame ${f}`,
    location: null,
  };
};

const rotationAngle = (i: number): ArchiveEntry => {
  const n = String(i).padStart(3, "0");
  return {
    id: `sample-rotation-${n}`,
    date: null,
    kind: "photo",
    src: `/media/products/jacket-001/rotation-cutout/sm/${n}.webp`,
    srcSet: `/media/products/jacket-001/rotation-cutout/sm/${n}.webp 640w, /media/products/jacket-001/rotation-cutout/lg/${n}.webp 910w`,
    width: 910,
    height: 512,
    alt: `The leather jacket, isolated — approximately ${i * 3}°`,
    category: "garments",
    fit: "contain",
    sample: true,
    source: `Rotation · ≈${i * 3}°`,
    location: null,
  };
};

const sampleSet: ArchiveEntry[] = [
  filmFrame("02", 0),
  rotationAngle(0),
  {
    id: "sample-tiled-wall",
    date: null,
    kind: "photo",
    src: leatherProfile.status === "supplied" ? leatherProfile.src[0].url : "",
    srcSet: leatherProfile.status === "supplied" ? srcSet(leatherProfile) : undefined,
    width: 910,
    height: 1418,
    alt: "The leather jacket worn — model in profile against a white tiled wall",
    category: "campaign",
    sample: true,
    source: "Photograph · IMG_9849",
    location: null,
  },
  filmFrame("01", 0),
  rotationAngle(30),
  filmFrame("02", 36),
  filmFrame("01", 36),
  rotationAngle(15),
  {
    id: "sample-sleeve-detail",
    date: null,
    kind: "photo",
    src: "/media/campaign/campaign-photo-01-closeup-460.webp",
    width: 460,
    height: 460,
    alt: "Close-up of the leather jacket's sleeve zip, mesh opening and pocket",
    category: "garments",
    sample: true,
    source: "Detail · IMG_9849",
    location: null,
  },
  filmFrame("02", 72),
  rotationAngle(60),
  filmFrame("01", 72),
  rotationAngle(45),
  filmFrame("02", 108),
  filmFrame("01", 108),
  rotationAngle(90),
  filmFrame("02", 144),
  rotationAngle(75),
  filmFrame("01", 144),
  rotationAngle(105),
];

/** What /archive shows: supplied archive photographs, then the labelled sample. */
export const archiveShown: ArchiveEntry[] = [
  ...archiveEntries.filter((e) => e.kind === "photo"),
  ...(ARCHIVE_PREVIEW_SAMPLE ? sampleSet.filter((e) => e.src) : []),
];
