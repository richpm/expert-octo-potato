/**
 * Homepage composition — TEMPORARY (founder: "Use a modular temporary
 * composition rather than independently establishing a permanent creative
 * direction"). Order follows Technical Brief §07.
 *
 * Every artwork slot is collection-specific and interchangeable: replace a
 * slot's `artwork` with approved media when it exists. Until then each slot
 * renders a labelled placeholder.
 */

export type ArtworkSlot = {
  status: "placeholder";
  subject: string;
  reason: string;
};

export type HomeModule =
  | { id: "entrance"; type: "entrance"; artwork: ArtworkSlot }
  | { id: "installation"; type: "installation"; artwork: ArtworkSlot }
  | { id: "against-the-grain"; type: "exhibition"; artwork: ArtworkSlot }
  | { id: "collection"; type: "collection-preview" }
  | { id: "material"; type: "material" }
  | { id: "objects-studies"; type: "objects-studies" }
  | { id: "closing"; type: "closing" };

export const homepageModules: HomeModule[] = [
  {
    id: "entrance",
    type: "entrance",
    artwork: {
      status: "placeholder",
      subject: "Opening artwork — collection-specific",
      reason: "Awaiting founder approval",
    },
  },
  {
    id: "installation",
    type: "installation",
    artwork: {
      status: "placeholder",
      subject: "Interactive artistic installation",
      reason: "Concept not approved as artwork (e.g. hammer / paint-roller studies)",
    },
  },
  {
    id: "against-the-grain",
    type: "exhibition",
    artwork: {
      status: "placeholder",
      subject: "Editorial image",
      reason: "Awaiting approved photography",
    },
  },
  { id: "collection", type: "collection-preview" },
  { id: "material", type: "material" },
  { id: "objects-studies", type: "objects-studies" },
  { id: "closing", type: "closing" },
];
