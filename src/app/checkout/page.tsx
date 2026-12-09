import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";

export const metadata: Metadata = { title: "Checkout — prototype" };

/**
 * Simulated checkout (Technical Brief §17). Native scroll (Lenis disabled on
 * this route), no experimental motion, no payment details collected, no
 * order placed.
 */
export default function CheckoutPage() {
  return <CheckoutFlow />;
}
