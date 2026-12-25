"use client";

/**
 * Notify Me (Revision 09 §11 E): size → email → availability-only consent
 * → confirmation, tied to product + variant. Talks to /api/notify, which
 * refuses honestly while no notification service is connected (the form
 * then says nothing was saved). Never subscribes anyone to marketing.
 * The device remembers only that a request was made (product + size), never
 * the email address.
 */
import { useId, useState } from "react";
import type { Product } from "@/lib/products/types";
import { displayName } from "@/content/products";
import { notifyEligible, notifyVariants } from "@/lib/shop/notify";
import { Modal } from "@/components/dialog/Modal";
import styles from "./NotifyMe.module.css";

type Result = { kind: "test" | "duplicate" | "not-configured" | "error"; message: string } | null;
const REQ = "donkor-prototype:notify:v1";

const requested = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(REQ) ?? "[]");
  } catch {
    return [];
  }
};

export function NotifyMe({ product, variant = "link" }: { product: Product; variant?: "link" | "button" }) {
  const [open, setOpen] = useState(false);
  if (!notifyEligible(product)) return null;
  return (
    <>
      <button
        type="button"
        className={variant === "button" ? styles.trigger : styles.link}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-haspopup="dialog"
        data-notify-open={product.slug}
      >
        Notify me
      </button>
      {open ? <NotifyDialog product={product} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function NotifyDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const name = displayName(product);
  const { verified, labels } = notifyVariants(product);
  const [size, setSize] = useState(labels.length === 1 ? labels[0] : "");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [field, setField] = useState<{ name: string; message: string } | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [isOpen, setIsOpen] = useState(true);
  const id = useId();
  const close = () => {
    setIsOpen(false);
    window.setTimeout(onClose, 400);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setField(null);
    if (!size) return setField({ name: "variant", message: "Choose a size." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setField({ name: "email", message: "Enter a valid email address." });
    if (!consent) return setField({ name: "consent", message: "Confirm that we may email you about this piece." });
    const key = `${product.slug}|${size}`;
    setBusy(true);
    try {
      const r = await fetch("/api/notify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: product.slug, variant: size, email, consent }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 503 || j.status === "not-configured") setResult({ kind: "not-configured", message: j.message ?? "Notifications are not connected in this preview. Nothing was saved." });
      else if (j.status === "invalid") setField({ name: j.field ?? "email", message: j.message });
      else if (j.status === "duplicate" || j.status === "test") {
        localStorage.setItem(REQ, JSON.stringify([...new Set([...requested(), key])]));
        setResult({ kind: j.status, message: j.message });
      } else setResult({ kind: "error", message: "Something went wrong. Please try again." });
    } catch {
      setResult({ kind: "error", message: "The request could not be sent. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  const already = requested().includes(`${product.slug}|${size}`);

  return (
    <Modal open={isOpen} onClose={close} title="Notify me" className={styles.dialog}>
      <div data-notify-dialog={product.slug}>
        <p className={styles.product}>{name}</p>
        {result ? (
          <div className={styles.result} role="status" data-notify-result={result.kind}>
            <p className={styles.resultHead}>
              {result.kind === "test" ? "Request recorded (test mode)" : result.kind === "duplicate" ? "Already requested" : result.kind === "not-configured" ? "Not connected yet" : "Not sent"}
            </p>
            <p>{result.message}</p>
            {result.kind === "error" ? (
              <button type="button" className={styles.trigger} onClick={() => setResult(null)}>
                Try again
              </button>
            ) : (
              <button type="button" className={styles.trigger} onClick={close}>
                Done
              </button>
            )}
          </div>
        ) : (
          <form className={styles.form} onSubmit={submit} noValidate>
            <fieldset className={styles.sizes} aria-describedby={`${id}-size-note`}>
              <legend className={styles.label}>Size</legend>
              <div className={styles.sizeRow}>
                {labels.map((l) => (
                  <label key={l} className={styles.size} data-selected={size === l || undefined}>
                    <input type="radio" name={`${id}-size`} value={l} checked={size === l} onChange={() => setSize(l)} />
                    {l}
                  </label>
                ))}
              </div>
              <p id={`${id}-size-note`} className={styles.note}>
                {verified ? "We will write when this size is available." : "Sizes are to be confirmed — we will write when the piece is available."}
              </p>
              {field?.name === "variant" ? <p className={styles.error}>{field.message}</p> : null}
            </fieldset>
            <label className={styles.label} htmlFor={`${id}-email`}>
              Email
            </label>
            <input
              id={`${id}-email`}
              className={styles.input}
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={field?.name === "email" || undefined}
              aria-describedby={field?.name === "email" ? `${id}-err` : undefined}
              data-notify-email
            />
            {field?.name === "email" ? (
              <p id={`${id}-err`} className={styles.error}>
                {field.message}
              </p>
            ) : null}
            <label className={styles.consent}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-notify-consent />
              <span>Email me only about the availability of this piece. No newsletter or marketing. One message, then the request is deleted.</span>
            </label>
            {field?.name === "consent" ? <p className={styles.error}>{field.message}</p> : null}
            {already ? <p className={styles.note}>You have already asked about this size on this device.</p> : null}
            <button type="submit" className={styles.submit} disabled={busy} data-notify-submit>
              {busy ? "Sending…" : "Notify me"}
            </button>
            <p className={styles.note}>
              Privacy: your address is used for this request only. <a href="/information#privacy">Privacy</a>
            </p>
          </form>
        )}
      </div>
    </Modal>
  );
}
