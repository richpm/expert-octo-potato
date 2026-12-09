# DONKOR — Technical Development Brief: Amendments

Amendments to the Technical Development Brief (Independent Website Prototype / V.01).
Each amendment records a founder instruction verbatim in intent. The full brief will be
committed alongside this file when the project repository is initialized (Phase 01).

---

## A-01 — Jacket Video Background Integration

- **Recorded:** 2026-12-09
- **Source:** Founder instruction
- **Applies to:** §10 Dedicated Product Worlds, §11 Approved Jacket Rotation
- **Implementation phase:** Phase 03 — Product Experience (do not begin earlier)
- **Status:** Recorded. Blocking limitation reported (see Inspection Findings) — awaiting founder decision on approach.

### Requirement

The approved jacket rotation video has a background that differs from the approved palette
(founder estimate ≈ `#BBD9EE`). Create a dedicated product environment that seamlessly
matches the video's existing background, so the garment appears to rotate freely within the
website rather than inside an embedded video.

- Sample the actual background colour from multiple video frames to determine the most accurate value.
- Match the surrounding container to the video's background.
- No visible rectangular box around the video.
- Maintain sufficient negative space around the jacket.
- Preserve the complete garment throughout playback — no cropping.
- Must work across desktop, tablet and mobile.
- Smooth, controlled transitions between the product environment and approved Glacier Blue sections.

### Asset preservation (strict)

- Do not recolour, regenerate, filter, crop or modify the approved jacket video.
- Do not change the garment's texture, lighting, proportions, rotation speed or construction.
- Do not replace Glacier Blue globally. The sampled colour is a **product-specific environmental
  colour**, not a new brand colour.
- If the background cannot be matched seamlessly with a solid CSS colour, report the limitation
  **before** modifying anything.

### Inspection findings (2026-12-09, read-only analysis of all 301 frames)

| Check | Result |
|---|---|
| Temporal stability of background | Stable. Frame-to-frame variation < 1 RGB unit. |
| Spatial uniformity of background | **Not uniform.** Soft radial falloff: corners ≈ `#B8D6ED`, edge midpoints ≈ `#BAD8F0`–`#BBD9F2`, top-centre ≈ `#C1DEF8`. Overall mean ≈ `#BEDBF3`. Spread up to ~9 units per channel. |
| Solid-colour match | **Not seamless.** Any single colour will differ from part of the video edge; a faint rectangle is likely on large, calibrated displays. **Limitation reported; nothing modified.** |
| Garment clearance | Top: 19 px minimum (frame 166). Bottom: sleeve cuff reaches the bottom edge in frames 213–233 (zero clearance). Left/right: ≥ 188 px. |

Note: browsers decode BT.709 video through their own colour pipelines, so a CSS colour that
matches sampled pixel values may still render slightly differently per browser/GPU. Must be
verified on real devices (Safari, Chrome, Firefox; iOS, Android).

Candidate approaches (none approved):

1. Surrounding environment uses a CSS gradient reproducing the video's measured falloff (video untouched).
2. (1) plus a CSS edge feather on the left/right edges only, where no garment pixels ever appear (display-level, file untouched).
3. Founder supplies a version with a perfectly flat background or an alpha channel.

### Phase 03 test result (D-030 → D-035)

Approach tested: (1) + (2). Nothing in the video or frames was altered.

- **Field fit.** Per-pixel background field from all frames (garment pixels excluded), fitted with
  an elliptical radial gradient (horizontal radius W/2, vertical radius H; 7 stops
  `#C3DEF5 → #B8D6EC`). Mean fit error 0.96 RGB levels.
- **Placement.** The gradient layer is 2× frame width × 3× frame height, centred on the frame;
  beyond it the page shows `#B8D6EC`, the field's outer tone. So the environment continues the
  video's own light falloff rather than a flat colour.
- **Edge blending.** 14 % CSS mask feather on the left and right edges only. The garment never
  comes closer than 20.7 % of the frame width to either side. Top and bottom are not feathered
  (the sleeve cuff touches the bottom edge in frames 213–233).
- **Measured seams** (Chromium, 1440×900, mean absolute RGB difference across each frame edge):
  top 1.13 · bottom 0.87 · left 0.49 · right 0.35. Automated check: ≤ 2.5.
- **Transition to Glacier.** The page background cross-fades from the environment tone to Glacier
  Blue when *Under the Surface* enters (800 ms, weighted ease; instant for reduced motion).
- **Remaining limitation.** Safari/iOS and wide-gamut displays may render the WebP frames and the
  CSS colours through different colour pipelines. Verify on real devices before approval.
