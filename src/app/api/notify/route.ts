/**
 * Notify Me endpoint (Revision 09 §11 E).
 *
 * There is NO notification backend connected to this prototype. The route
 * therefore refuses with 503 "not-configured" — the interface says so and
 * never shows a false success. Nothing is stored and no email is sent.
 *
 * - NOTIFY_TEST_MODE=1 (local testing only; never set on a preview): accepts
 *   valid requests and answers `{ status: "test" }` — still no email sent,
 *   nothing persisted beyond this process's memory (duplicate detection).
 * - To connect a real service (e.g. Shopify Back in Stock / Klaviyo), see
 *   docs/revision-09-record.md §Notify Me: implement `deliver()` with the
 *   provider's API, keyed by product + variant, with double opt-in.
 *
 * Consent is availability-only: a request never subscribes anyone to
 * marketing.
 */
import { NextResponse } from "next/server";
import { products, saleState } from "@/content/products";

const testMode = () => process.env.NOTIFY_TEST_MODE === "1";
const seen = new Set<string>();

export function GET() {
  return NextResponse.json({ configured: false, testMode: testMode() });
}

export async function POST(req: Request) {
  let body: { slug?: unknown; variant?: unknown; email?: unknown; consent?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "invalid", message: "The request could not be read." }, { status: 400 });
  }
  const slug = typeof body.slug === "string" ? body.slug : "";
  const variant = typeof body.variant === "string" && body.variant.length <= 40 ? body.variant : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const p = products.find((x) => x.slug === slug);
  if (!p || p.edition === "one-of-one" || saleState(p).canBuy) {
    return NextResponse.json({ status: "invalid", message: "Notifications are not offered for this piece." }, { status: 400 });
  }
  if (!variant) return NextResponse.json({ status: "invalid", field: "variant", message: "Choose a size." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return NextResponse.json({ status: "invalid", field: "email", message: "Enter a valid email address." }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ status: "invalid", field: "consent", message: "Confirm that we may email you about this piece." }, { status: 400 });
  }
  if (!testMode()) {
    return NextResponse.json(
      { status: "not-configured", message: "Notifications are not connected in this preview. Nothing was saved and no email will be sent." },
      { status: 503 },
    );
  }
  const key = `${slug}|${variant}|${email}`;
  if (seen.has(key)) return NextResponse.json({ status: "duplicate", message: "You have already asked to be notified for this size." });
  seen.add(key);
  return NextResponse.json({ status: "test", message: "Test mode — request accepted. No email was sent." });
}
