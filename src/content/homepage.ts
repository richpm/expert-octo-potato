/**
 * Homepage composition (Creative Revision 02 §11) — campaign-led:
 *   1. Campaign      — full-screen campaign film (brief 2026-12-11 §01)
 *   2. Juxtaposition — editorial sequence moved through sideways (§02)
 *   3. Collection    — the living lookbook, introduced without statements
 *
 * Campaign media lives in `src/content/campaign.ts`. No copy is displayed.
 */
import { brownJacket, leatherProfile, whiteOutfit, type CampaignImage } from "./campaign";

export type SequenceEntry =
  | { kind: "jacket" }
  | {
      kind: "photo";
      image: CampaignImage;
      /** Composition role → CSS class in HomeModules.module.css. */
      role: "feature" | "counter" | "quiet";
      sizes: string;
      drift: number;
    };

/** Brief §02 order. "jacket" = the approved 360° rotation (preserved). */
export const editorialSequence: SequenceEntry[] = [
  {
    kind: "photo",
    image: leatherProfile,
    role: "feature",
    sizes: "(max-width: 767px) 82vw, 52vh",
    drift: 10,
  },
  {
    kind: "photo",
    image: whiteOutfit,
    role: "counter",
    sizes: "(max-width: 767px) 64vw, 30vw",
    drift: 24,
  },
  { kind: "jacket" },
  {
    kind: "photo",
    image: brownJacket,
    role: "quiet",
    sizes: "(max-width: 767px) 74vw, 42vh",
    drift: 6,
  },
];
