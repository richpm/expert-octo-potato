import { leatherCloseUp, leatherGarage, leatherProfile, type CampaignImage } from "./campaign";

/**
 * Product page editorial spread — slot definitions (Creative Revision 02 §16).
 *
 * A continuous spread after the 360° presentation: on-body photography,
 * alternative angles, natural material close-ups and construction details.
 * Slots without supplied photography render a labelled placeholder.
 * Supplied campaign photography is assigned per product in `spreadMedia`.
 * Layout: `span` of 12 columns, `drop` = vertical offset step.
 */
export type SpreadSlot = {
  id: string;
  subject: "On-body photography" | "Alternative angle" | "Material close-up" | "Construction detail";
  ratio: string;
  span: 4 | 5 | 6 | 7 | 8;
  drop?: 0 | 1 | 2;
  /** Close-ups get the integrated magnifier (no branded title). */
  closeUp?: boolean;
};

export const spreadSlots: SpreadSlot[] = [
  { id: "on-body", subject: "On-body photography", ratio: "4 / 5", span: 7 },
  { id: "angle-01", subject: "Alternative angle", ratio: "3 / 4", span: 5, drop: 2 },
  { id: "close-up", subject: "Material close-up", ratio: "1 / 1", span: 5, closeUp: true },
  { id: "angle-02", subject: "Alternative angle", ratio: "4 / 5", span: 6, drop: 1 },
  { id: "construction", subject: "Construction detail", ratio: "3 / 2", span: 8 },
];

/**
 * Per-product photography (brief 2026-12-11 §03, leather jacket):
 * - on-body: garage, crossed arms — silhouette and fit (awaiting file)
 * - angle-01: side profile — leather texture, sleeve construction, zips
 * - close-up: authentic crop of the side profile, for the magnifier
 */
export const spreadMedia: Record<string, { slots: Partial<Record<string, CampaignImage>>; closeUp?: { src: string; alt: string } }> = {
  "leather-jacket": {
    slots: { "on-body": leatherGarage, "angle-01": leatherProfile },
    closeUp: leatherCloseUp,
  },
};
