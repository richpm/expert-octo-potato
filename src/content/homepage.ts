/**
 * Homepage composition (Creative Revision 02 §11) — campaign-led:
 *   1. Campaign      — full-screen cinematic campaign (models + garments)
 *   2. Juxtaposition — editorial sequence of garments, people, objects and
 *                      artistic environments, moved through sideways
 *   3. Collection    — the living lookbook, introduced without statements
 *
 * Campaign imagery and final homepage artwork are supplied separately
 * (§11, §26). Every slot below is a labelled placeholder; replace a slot's
 * `src` with approved media when it exists. No copy is displayed.
 */

export type ArtworkSlot = {
  status: "placeholder";
  subject: string;
  reason: string;
  ratio: string;
};

export const campaign: ArtworkSlot = {
  status: "placeholder",
  subject: "Campaign film — full screen, models wearing DONKOR",
  reason: "Campaign photography and film to be supplied",
  ratio: "16 / 9",
};

/** Order of the editorial juxtaposition. "jacket" = the approved rotation video. */
export const juxtaposition: (ArtworkSlot | "jacket")[] = [
  {
    status: "placeholder",
    subject: "Campaign portrait — model",
    reason: "Awaiting campaign photography",
    ratio: "3 / 4",
  },
  "jacket",
  {
    status: "placeholder",
    subject: "Object in an unexpected context",
    reason: "Awaiting approved artwork",
    ratio: "4 / 5",
  },
  {
    status: "placeholder",
    subject: "Artistic environment",
    reason: "Awaiting approved artwork",
    ratio: "16 / 10",
  },
  {
    status: "placeholder",
    subject: "Garment detail — editorial",
    reason: "Awaiting campaign photography",
    ratio: "2 / 3",
  },
];
