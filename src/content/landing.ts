/**
 * Homepage landing — Revision 08 Stage 03 (D-111). Supersedes the Rev 07
 * photograph-around-the-jacket reveal (D-101), where the floating jacket's
 * sleeves stayed visible over the model's crossed arms.
 *
 * Four movements, all scrubbed by scroll and reversible:
 *   01 Discovery  the isolated approved jacket (rotation, ground removed —
 *                 D-100) floats on black.
 *   02 Rotation   one full turn, ending on frame 0 (front).
 *   03 Transition the camera pushes in on the collar and centre-front zip
 *                 until the jacket is wider than the screen (its hanging
 *                 sleeves leave the frame); focus softens as it arrives
 *                 (natural depth of field), and the APPROVED CAMPAIGN FILM is
 *                 met at its own closest frame — the same collar, zip and
 *                 raglan seams, already in place.
 *   04 Reveal     the film's own camera pulls back (its frames 144 → 288,
 *                 unaltered), focus returns, and the model and the garage
 *                 appear around the garment. The final frame holds.
 *
 * The film frames are extracted unaltered (no grading, crop or retouch);
 * scale and focus are applied at display time only.
 *
 * Alignment — collar base / centre front where the raglan zips start, and
 * the shoulder span (verified with 50 % overlays at the meeting framing,
 * docs/revision-08-record.md; edge-correlation registration was tried and
 * rejected — flat-laid vs worn leather correlate too weakly, r ≈ 0.1–0.2):
 *   rotation frame 0 (910×512 source): (452, 92); shoulder span ≈ 250 px
 *   film 02 frame 144 (1280×720):      (620, 40); shoulder span ≈ 750 → 3.2
 *   film 01 frame 144 (720 px square): (345, 292); span ≈ 470 → 1.9
 * Collar buttons and centre-front zips then coincide within a few pixels;
 * raglan zips run close. Not seamless: the rotation's stand collar is
 * upright (on a form) and the worn one folded, and the sleeves differ — so
 * the meeting is framed on the chest (phones: zoom 1.6, face out of frame)
 * and crossed behind a short depth of field.
 *
 * To replace the campaign after the photoshoot: export a camera move that
 * ends wide (or a single photograph: one-frame sequence) into
 * public/media/campaign/landing/{lg,sq}/NNN.webp and update the entry
 * below — the component needs no change.
 */

export type FilmSequence = {
  /** Frame URL pattern; {index} = 000… */
  path: string;
  count: number;
  width: number;
  height: number;
  /** Film point (px) that sits under the rotation anchor at the meeting. */
  anchor: { x: number; y: number };
  /** Film px per rotation-source px at the meeting. */
  ratio: number;
  /** Extra zoom on the film at the meeting — only while blurred; settles to 1. */
  meetZoom: number;
  /** Film point centred on screen at the meeting (upper chest). */
  meetFocus: { x: number; y: number };
  /** Final framing: film point (percent) kept centred where cover allows. */
  focus: { x: number; y: number };
  alt: string;
};

export type LandingCampaign = {
  id: "garage";
  /** Rotation frame that faces the camera like the film (front). */
  alignFrame: number;
  /** Rotation-source point (px of 910×512) on the collar base / centre front. */
  rotationAnchor: { x: number; y: number };
  /** Desktop / tablet: film 02 (16:9). Phones: film 01 (square, lighter). */
  wide: FilmSequence;
  square: FilmSequence;
};

const ALT = "Campaign film — the distressed grey leather jacket, worn with arms crossed, in a garage at night";

export const landingCampaign: LandingCampaign = {
  id: "garage",
  alignFrame: 0,
  rotationAnchor: { x: 452, y: 92 },
  wide: {
    path: "/media/campaign/landing/lg/{index}.webp",
    count: 49, // film 02 frames 144–288, every 3rd
    width: 1280,
    height: 720,
    anchor: { x: 620, y: 40 },
    ratio: 3.2,
    meetZoom: 1.3,
    meetFocus: { x: 620, y: 170 },
    focus: { x: 48.5, y: 50 },
    alt: ALT,
  },
  square: {
    path: "/media/campaign/landing/sq/{index}.webp",
    count: 37, // film 01 frames 144–288, every 4th, 720 px
    width: 720,
    height: 720,
    anchor: { x: 345, y: 292 },
    ratio: 1.9,
    meetZoom: 1.6,
    meetFocus: { x: 345, y: 490 },
    focus: { x: 50, y: 50 },
    alt: ALT,
  },
};

/** Jacket bounds inside a rotation frame (frame 0 alpha box, px of 910×512). */
export const JACKET_BOX = { x: 196, y: 28, w: 508, h: 448 };
