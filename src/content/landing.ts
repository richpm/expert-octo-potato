/**
 * Homepage landing scenes — Revision 07 §05 (D-101).
 *
 * The landing opens on the isolated flagship jacket (the approved rotation,
 * transparent-ground derivative D-100), turns it once with the scroll, then
 * reveals a campaign photograph AROUND it. Each scene states which rotation
 * frame matches the jacket's orientation in that photograph, and where the
 * 910×512 frame must sit (percent of the photograph) so collar, zip and
 * shoulders coincide. Measured with overlays (docs/revision-07-record.md):
 *
 *   garage  — film 02 first frame (1280×720, darker, night). Frame 0 (front).
 *             Scale 0.95 of photo px; collar top, zip line, raglan stripes,
 *             shoulders and hem coincide; sleeves differ (crossed arms).
 *   profile — IMG_9849 (910×1418, lighter, flash on white tiles). Frame 27
 *             (≈81°). Scale 1.376; collar and front zip coincide; the bent
 *             arm makes the worn silhouette fuller than the frame.
 *
 * Desktop uses `garage` (landscape), phones use `profile` (portrait: whole
 * frame, no heavy crop or enlargement). `?campaign=garage|profile` forces
 * either on any screen for comparison. To replace a photograph, change the
 * entry here (image + alignFrame + align) — the component needs no change.
 */

export type LandingScene = {
  id: "garage" | "profile";
  image: { src: string; srcSet?: string; width: number; height: number; alt: string };
  /** Rotation frame (0–119) whose orientation matches the photograph. */
  alignFrame: number;
  /** Where the rotation frame sits on the photograph, percent of its width / height. */
  align: { left: number; top: number; width: number; height: number };
  /** Jacket centre on the photograph (percent) — reveal origin, crop focus. */
  focus: { x: number; y: number };
};

export const landingScenes: Record<LandingScene["id"], LandingScene> = {
  garage: {
    id: "garage",
    image: {
      src: "/media/campaign/campaign-film-02-poster.webp",
      width: 1280,
      height: 720,
      alt: "Campaign photograph — the distressed grey leather jacket, worn with arms crossed, in a garage at night",
    },
    alignFrame: 0,
    align: { left: 15.12, top: 24.56, width: 67.54, height: 67.56 },
    focus: { x: 48.5, y: 55.7 },
  },
  profile: {
    id: "profile",
    image: {
      src: "/media/campaign/campaign-photo-01-910.webp",
      srcSet: "/media/campaign/campaign-photo-01-480.webp 480w, /media/campaign/campaign-photo-01-720.webp 720w, /media/campaign/campaign-photo-01-910.webp 910w",
      width: 910,
      height: 1418,
      alt: "Campaign photograph — the distressed grey leather jacket, worn, in profile against a white tiled wall",
    },
    alignFrame: 27,
    align: { left: -18.53, top: 40.95, width: 137.6, height: 49.68 },
    focus: { x: 35.7, y: 64 },
  },
};

/** Jacket bounds inside a rotation frame (frame 0 alpha box, px of 910×512). */
export const JACKET_BOX = { x: 196, y: 28, w: 508, h: 448 };
