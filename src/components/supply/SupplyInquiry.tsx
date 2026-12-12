"use client";

/**
 * Supply inquiry — structural foundation (Revision 03 §08).
 *
 * Prototype: nothing is sent or stored. Submitting validates the form and
 * shows a clear prototype notice. The inquiry areas are the founder's own
 * list; no descriptions, prices, capabilities or minimums are added.
 * A real destination (email service / CRM) needs founder approval.
 */
import { useId, useState, type FormEvent } from "react";
import styles from "./SupplyInquiry.module.css";

const AREAS = [
  "Custom merchandise",
  "Screen printing",
  "Embroidery",
  "Garment manufacturing",
  "Business and brand supply",
];

export function SupplyInquiry() {
  const id = useId();
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    setSent(true); // Prototype: the inquiry is not transmitted anywhere.
  };

  if (sent) {
    return (
      <div className={styles.done} role="status" data-supply-status>
        <p>Prototype — this inquiry was not sent. Nothing has been stored.</p>
        <button type="button" onClick={() => setSent(false)}>
          New inquiry
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate={false} data-supply-form>
      <p className={`${styles.notice} t-annotation`}>Prototype — inquiries are not sent.</p>
      <fieldset className={styles.areas}>
        <legend>Inquiry</legend>
        {AREAS.map((a, i) => (
          <label key={a} className={styles.area}>
            <input type="radio" name="area" value={a} required={i === 0} />
            <span>{a}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.fields}>
        <label htmlFor={`${id}-name`}>Name</label>
        <input id={`${id}-name`} name="name" autoComplete="name" required />
        <label htmlFor={`${id}-email`}>Email</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required />
        <label htmlFor={`${id}-org`}>Company or brand (optional)</label>
        <input id={`${id}-org`} name="organisation" autoComplete="organization" />
        <label htmlFor={`${id}-msg`}>Message</label>
        <textarea id={`${id}-msg`} name="message" rows={5} required />
      </div>
      <button type="submit" className={styles.submit}>
        Send inquiry
      </button>
    </form>
  );
}
