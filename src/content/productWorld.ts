/**
 * Product World shared copy and slot definitions (Phase 03).
 * Everything here is placeholder architecture — no garment facts.
 */
import type { LensDetail } from "@/components/product/MaterialLens";
import type { ComponentSlot } from "@/components/product/Deconstructed";

export const productWorldCopy = {
  surfaceIntro:
    "Real textures, stitching, hardware and construction will be shown here through actual high-resolution material photography. Until it is supplied, the Material Lens demonstrates its interaction on a neutral calibration target.",
  lensDetails: [
    { id: "surface", label: "Surface", awaiting: "Awaiting surface photography" },
    { id: "stitching", label: "Stitching", awaiting: "Awaiting stitching photography" },
    { id: "hardware", label: "Hardware", awaiting: "Awaiting hardware photography" },
    { id: "distressing", label: "Distressing", awaiting: "Awaiting distressing photography" },
  ] satisfies LensDetail[],
  deconstructionSlots: [
    { id: "panel", kind: "Panel imagery" },
    { id: "lining", kind: "Lining" },
    { id: "hardware", kind: "Hardware" },
    { id: "annotation", kind: "Construction annotation" },
    { id: "material", kind: "Material description" },
  ] satisfies ComponentSlot[],
};
