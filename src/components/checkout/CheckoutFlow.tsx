"use client";

/**
 * Simulated checkout — prototype only.
 *
 * - Market: United States · USD · English (src/lib/commerce/market.ts).
 * - Collects NO payment information. Contact/delivery fields exist to
 *   demonstrate the flow; they stay in memory on this page, are never sent
 *   or stored, and are cleared on completion. Visitors are asked to use
 *   example details.
 * - Submission goes through `prototypeAdapter`, which places no order.
 * - Accessible validation: error summary (focused) + inline messages.
 */

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { bag, subtotal, useBag } from "@/lib/bag/store";
import { defaultMarket, formatMoney, prototypeAdapter, type OrderResult } from "@/lib/commerce/market";
import styles from "./CheckoutFlow.module.css";

type Fields = { email: string; name: string; address: string; city: string; state: string; zip: string };
const EMPTY: Fields = { email: "", name: "", address: "", city: "", state: "", zip: "" };
const EXAMPLE: Fields = {
  email: "visitor@example.com",
  name: "Example Visitor",
  address: "1 Example Street",
  city: "Example City",
  state: "NY",
  zip: "10001",
};
const LABELS: Record<keyof Fields, string> = {
  email: "Email",
  name: "Full name",
  address: "Street address",
  city: "City",
  state: "State",
  zip: "ZIP code",
};

function validate(f: Fields): Partial<Record<keyof Fields, string>> {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter an email address in the format name@example.com.";
  if (!f.name.trim()) e.name = "Enter a full name.";
  if (!f.address.trim()) e.address = "Enter a street address.";
  if (!f.city.trim()) e.city = "Enter a city.";
  if (!/^[A-Za-z]{2}$/.test(f.state.trim())) e.state = "Enter a two-letter state code, for example NY.";
  if (!/^\d{5}(-\d{4})?$/.test(f.zip.trim())) e.zip = "Enter a 5-digit ZIP code.";
  return e;
}

export function CheckoutFlow() {
  const state = useBag();
  const sub = subtotal(state);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [result, setResult] = useState<OrderResult | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const market = defaultMarket;

  const money = (n: number | null) => (n == null ? "To be confirmed" : formatMoney(n, market));
  const subtotalValue = state.lines.length && sub.unpriced === 0 ? sub.amount : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const r = await prototypeAdapter.submit({
      lines: state.lines.map((l) => ({ slug: l.slug, size: l.size, quantity: l.quantity })),
      market,
    });
    setFields(EMPTY);
    bag.clear();
    setResult(r);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const field = (k: keyof Fields, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={styles.field}>
      <label htmlFor={`${id}-${k}`}>{LABELS[k]}</label>
      <input
        id={`${id}-${k}`}
        name={k}
        value={fields[k]}
        onChange={(e) => setFields((f) => ({ ...f, [k]: e.target.value }))}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `${id}-${k}-error` : undefined}
        autoComplete="off"
        data-native-cursor
        {...props}
      />
      {errors[k] && (
        <p id={`${id}-${k}-error`} className={styles.error}>
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <div className={styles.checkout} data-surface="chalk" data-checkout>
      <div className={styles.banner} role="note">
        <strong>Prototype checkout.</strong> No order will be placed, nothing will be charged, and no payment details are
        requested. Please use example details only — nothing you enter is sent or stored.
      </div>

      {result ? (
        <section className={styles.done} aria-labelledby={`${id}-done`}>
          <h1 id={`${id}-done`} ref={doneRef} tabIndex={-1} className={styles.title}>
            Prototype checkout complete
          </h1>
          <p>{result.message}</p>
          <p className="t-annotation">The prototype bag has been emptied. Form details were discarded.</p>
          <p className={styles.links}>
            <Link href="/shop">Return to Shop</Link>
            <Link href="/">Home</Link>
          </p>
        </section>
      ) : (
        <>
          <h1 className={styles.title}>Checkout</h1>
          <p className={`${styles.market} t-annotation`}>
            Market: {market.country} · {market.currency} · {market.language}
          </p>

          {state.lines.length === 0 ? (
            <div className={styles.empty}>
              <p>Your bag is empty.</p>
              <Link href="/shop">Shop</Link>
            </div>
          ) : (
            <div className={styles.grid}>
              <form className={styles.form} onSubmit={submit} noValidate aria-label="Checkout">
                {Object.keys(errors).length > 0 && (
                  <div ref={summaryRef} tabIndex={-1} className={styles.summary} role="alert" aria-labelledby={`${id}-errs`}>
                    <h2 id={`${id}-errs`}>There is a problem</h2>
                    <ul>
                      {(Object.keys(errors) as (keyof Fields)[]).map((k) => (
                        <li key={k}>
                          <a href={`#${id}-${k}`}>{errors[k]}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <fieldset className={styles.group}>
                  <legend>Contact</legend>
                  {field("email", { type: "email", inputMode: "email" })}
                </fieldset>

                <fieldset className={styles.group}>
                  <legend>Delivery</legend>
                  {field("name")}
                  {field("address")}
                  <div className={styles.row}>
                    {field("city")}
                    {field("state", { maxLength: 2 })}
                    {field("zip", { inputMode: "numeric", maxLength: 10 })}
                  </div>
                  <div className={styles.field}>
                    <span className={styles.staticLabel}>Country</span>
                    <p className={styles.static}>{market.country}</p>
                  </div>
                  <p className={styles.static}>Delivery method and cost: to be confirmed.</p>
                </fieldset>

                <fieldset className={styles.group}>
                  <legend>Payment</legend>
                  <p className={styles.static}>
                    Not collected in this prototype. No card, bank or wallet details are requested.
                  </p>
                </fieldset>

                <div className={styles.actions}>
                  <button type="submit" className={styles.primary}>
                    Complete prototype checkout
                  </button>
                  <button type="button" className={styles.secondary} onClick={() => (setFields(EXAMPLE), setErrors({}))}>
                    Fill with example details
                  </button>
                </div>
              </form>

              <aside className={styles.order} aria-labelledby={`${id}-order`}>
                <h2 id={`${id}-order`}>Order summary</h2>
                <ul role="list" className={styles.lines}>
                  {state.lines.map((l) => (
                    <li key={l.id}>
                      <span>
                        {l.name}
                        <span className="t-annotation">
                          {" "}
                          · Size {l.size}
                          {l.sizeIsDemonstration ? " (demonstration)" : ""} · Qty {l.quantity}
                        </span>
                      </span>
                      <span>{money(l.unitPrice == null ? null : l.unitPrice * l.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className={styles.totals}>
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{money(subtotalValue)}</dd>
                  </div>
                  <div>
                    <dt>Delivery</dt>
                    <dd>To be confirmed</dd>
                  </div>
                  <div>
                    <dt>Sales tax</dt>
                    <dd>To be confirmed</dd>
                  </div>
                  <div className={styles.total}>
                    <dt>Total</dt>
                    <dd>{subtotalValue == null ? "To be confirmed" : `${money(subtotalValue)} + delivery and tax`}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          )}
        </>
      )}
    </div>
  );
}
